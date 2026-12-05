import { SmsProvider } from "#src/utils/sms/mock-sms-provider.js";

import { PHONE_VERIFICATION_CONFIG } from "./phone-verification.constants.js";
import {
    generateOtp,
    hashOtp,
    maskMobileNumber,
} from "./phone-verification.helpers.js";
import type { PhoneVerificationRepository } from "./phone-verification.repository.js";

export function createPhoneVerificationService(
    repository: PhoneVerificationRepository,
    smsProvider: SmsProvider,
    otpSecret: string,
) {
    async function getPhoneStatus(userId: string) {
        const account = await repository.getPhoneStatus(userId);

        if (!account) {
            return { status: "not_found" as const };
        }

        return {
            status: "success" as const,
            mobileNumber: account.mobileNumber,
            mobileNumberVerified: account.mobileNumberVerified,
        };
    }

    async function sendOtp(userId: string, mobileNumber: string) {
        const now = new Date();

        const otp = generateOtp();
        const codeHash = hashOtp(userId, otp, otpSecret);

        const result = await repository.createChallenge({
            userId,
            codeHash,
            now,
            expiresAt: new Date(
                now.getTime() +
                    PHONE_VERIFICATION_CONFIG.otpExpiresInSeconds * 1000,
            ),
            cooldownSeconds: PHONE_VERIFICATION_CONFIG.resendCooldownSeconds,
            maxSendsPerHour: PHONE_VERIFICATION_CONFIG.maxSendsPerHour,
            mobileNumber: mobileNumber,
        });

        if (result.status !== "created") {
            return result;
        }

        if (!result.challengeId) {
            throw new Error("Phone verification challenge was not created.");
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
        } catch (error) {
            try {
                await repository.invalidateChallenge(
                    userId,
                    result.challengeId,
                    new Date(),
                );
            } catch (invalidationError) {
                throw new AggregateError(
                    [error, invalidationError],
                    "SMS delivery failed and the verification challenge could not be invalidated.",
                    { cause: invalidationError },
                );
            }

            throw new Error("Failed to send phone verification code.", {
                cause: error,
            });
        }

        return {
            status: "sent" as const,
            mobileNumber: maskMobileNumber(result.mobileNumber),
            expiresInSeconds: PHONE_VERIFICATION_CONFIG.otpExpiresInSeconds,
            resendAfterSeconds: PHONE_VERIFICATION_CONFIG.resendCooldownSeconds,
        };
    }

    async function verifyPhoneOtp(userId: string, otp: string) {
        return repository.verifyChallenge({
            userId,
            otp,
            secret: otpSecret,
            maxAttempts: PHONE_VERIFICATION_CONFIG.maxAttempts,
            now: new Date(),
        });
    }

    return {
        getPhoneStatus,
        sendOtp,
        verifyPhoneOtp,
    };
}
export type PhoneVerificationService = ReturnType<
    typeof createPhoneVerificationService
>;
