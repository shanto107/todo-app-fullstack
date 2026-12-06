import { z } from "zod";

import { BDPhoneNumberSchema } from "../../profile/profile.validation.js";
import { PHONE_VERIFICATION_CONFIG } from "./phone-verification.constants.js";

export const sendOtpSchema = z.object({
    mobileNumber: BDPhoneNumberSchema,
});

export const verifyOtpSchema = z.object({
    otp: z
        .string()
        .regex(
            new RegExp(`^\\d{${PHONE_VERIFICATION_CONFIG.otpLength}}$`),
            `OTP must be ${PHONE_VERIFICATION_CONFIG.otpLength} digits.`,
        ),
});

export type SendOtpInput = z.infer<typeof sendOtpSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
