import { BadRequestError, NotFoundError } from "#src/utils/errors/app-error.js";
import type { SmsProvider } from "#src/utils/sms/mock-sms-provider.js";

import { PHONE_VERIFICATION_CONFIG } from "./phone-verification.constants.js";
import {
    generateOtp,
    hashOtp,
    maskMobileNumber,
} from "./phone-verification.helpers.js";
import type { PhoneVerificationRepository } from "./phone-verification.repository.js";
import type {
    SendOtpResult,
    VerifyOtpResult,
} from "./phone-verification.types.js";

export function createPhoneVerificationService(
    repository: PhoneVerificationRepository,
    smsProvider: SmsProvider,
    otpSecret: string,
) {
    async function getPhoneNumberStatus(userId: string) {
        const info = await repository.getPhoneNumberStatus(userId);

        if (!info) {
            throw new NotFoundError("Account not found.");
        }

        return {
            status: "success" as const,
            mobileNumber: info.mobileNumber,
            mobileVerified: info.mobileNumberVerified,
        };
    }

    async function sendOtp(
        userId: string,
        mobileNumber: string,
    ): Promise<SendOtpResult> {
        const otp = generateOtp(PHONE_VERIFICATION_CONFIG.otpLength);
        const codeHash = hashOtp(userId, otp, otpSecret);

        const now = new Date();

        const expiresAt = new Date(
            now.getTime() +
                PHONE_VERIFICATION_CONFIG.otpExpiresInSeconds * 1000,
        );

        const result = await repository.createChallenge({
            userId,
            codeHash,
            expiresAt,
            now,
            cooldownSeconds: PHONE_VERIFICATION_CONFIG.resendCooldownSeconds,
            maxSendsPerHour: PHONE_VERIFICATION_CONFIG.maxSendsPerHour,
            mobileNumber,
        });

        switch (result.status) {
            case "cooldown":
            case "rate_limited":
                return result;

            case "not_found":
                throw new NotFoundError("Account not found.");

            case "no_mobile_number":
                throw new BadRequestError(
                    "Add a mobile number to your profile before verifying it.",
                );

            case "mobile_number_mismatch":
                throw new BadRequestError(
                    "The submitted mobile number does not match your profile.",
                );

            case "already_verified":
                throw new BadRequestError(
                    "Your mobile number is already verified.",
                );

            case "created":
                break;
        }

        const message =
            `Your DPDC Ticketing App verification code is ${otp}. ` +
            `It expires in ${PHONE_VERIFICATION_CONFIG.otpExpiresInSeconds / 60} minutes. ` +
            "Do not share this code with anyone.";

        try {
            await smsProvider.sendSms({
                to: result.mobileNumber,
                message,
            });
        } catch (smsError) {
            const invalidationTimeStamp = new Date();

            try {
                const invalidated = await repository.invalidateChallenge(
                    userId,
                    result.challengeId,
                    invalidationTimeStamp,
                );

                if (!invalidated) {
                    throw new Error(
                        "The verification challenge was not invalidated.",
                        {
                            cause: smsError,
                        },
                    );
                }
            } catch (invalidationError) {
                throw new AggregateError(
                    [smsError, invalidationError],
                    "SMS delivery failed and the verification challenge could not be invalidated.",
                    { cause: invalidationError },
                );
            }

            throw new Error("Failed to send phone verification code.", {
                cause: smsError,
            });
        }

        return {
            status: "sent",
            mobileNumber: maskMobileNumber(result.mobileNumber),
            expiresInSeconds: PHONE_VERIFICATION_CONFIG.otpExpiresInSeconds,
            resendAfterSeconds: PHONE_VERIFICATION_CONFIG.resendCooldownSeconds,
        };
    }

    async function verifyOtp(
        userId: string,
        otp: string,
    ): Promise<VerifyOtpResult> {
        const result = await repository.verifyChallenge({
            userId,
            otp,
            secret: otpSecret,
            maxAttempts: PHONE_VERIFICATION_CONFIG.maxAttempts,
            now: new Date(),
        });

        switch (result.status) {
            case "verified":
                return result;

            case "invalid_code":
                return result;

            case "too_many_attempts":
                return {
                    status: "too_many_attempts",
                    remainingAttempts: 0,
                };

            case "not_found":
                throw new NotFoundError("Account not found.");

            case "no_mobile_number":
                throw new BadRequestError(
                    "No mobile number is associated with your account.",
                );

            case "already_verified":
                throw new BadRequestError(
                    "Your mobile number is already verified.",
                );

            case "no_active_challenge":
            case "expired":
                throw new BadRequestError(
                    "No active verification code was found. Request a new code.",
                );

            case "mobile_number_changed":
                throw new BadRequestError(
                    "Your mobile number has changed. Request a new verification code.",
                );
        }
    }

    return {
        getPhoneNumberStatus,
        sendOtp,
        verifyOtp,
    };
}

export type PhoneVerificationService = ReturnType<
    typeof createPhoneVerificationService
>;
