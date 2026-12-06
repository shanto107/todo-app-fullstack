import type { NextFunction } from "express";

import { attempt } from "#src/utils/helper-functions/attempt.js";
import { sendSuccess } from "#src/utils/helper-functions/http-response.js";

import { SUCCESS_CODES, successMessage } from "./phone-verification.message.js";
import type { PhoneVerificationService } from "./phone-verification.service.js";
import type {
    AuthenticatedPhoneVerificationResponse,
    GetPhoneStatusRequest,
    SendOtpRequest,
    VerifyOtpRequest,
} from "./phone-verification.types.js";

export function createPhoneNumberVerificationControllers(
    service: PhoneVerificationService,
) {
    async function getPhoneStatusHandler(
        _req: GetPhoneStatusRequest,
        res: AuthenticatedPhoneVerificationResponse,
        next: NextFunction,
    ) {
        const userId = res.locals.auth.user.id;

        const [result, error] = await attempt(
            service.getPhoneNumberStatus(userId),
        );

        if (error) {
            return next(error);
        }

        sendSuccess(
            res,
            200,
            SUCCESS_CODES.PHONE_STATUS_FETCHED,
            successMessage.getPhoneStatus(),
            result,
        );
    }

    async function sendOtpHandler(
        req: SendOtpRequest,
        res: AuthenticatedPhoneVerificationResponse,
        next: NextFunction,
    ) {
        const userId = res.locals.auth.user.id;
        const mobileNumber = req.body.mobileNumber;

        const [result, error] = await attempt(
            service.sendOtp(userId, mobileNumber),
        );

        if (error) {
            return next(error);
        }

        sendSuccess(
            res,
            200,
            SUCCESS_CODES.OTP_SENT,
            successMessage.sendOtp(),
            result,
        );
    }

    async function verifyOtpHandler(
        req: VerifyOtpRequest,
        res: AuthenticatedPhoneVerificationResponse,
        next: NextFunction,
    ) {
        const userId = res.locals.auth.user.id;
        const otp = req.body.otp;

        const [result, error] = await attempt(service.verifyOtp(userId, otp));

        if (error) {
            return next(error);
        }

        sendSuccess(
            res,
            200,
            SUCCESS_CODES.PHONE_VERIFIED,
            successMessage.verifyOtp(),
            result,
        );
    }

    return {
        getPhoneStatusHandler,
        sendOtpHandler,
        verifyOtpHandler,
    };
}

export type PhoneVerificationControllers = ReturnType<
    typeof createPhoneNumberVerificationControllers
>;
