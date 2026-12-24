import { z } from "zod";

export const changePasswordSchema = z
    .object({
        currentPassword: z.string().min(1, "Current password is required."),
        newPassword: z.string().min(1, "New password is required."),
        confirmPassword: z.string().min(1, "Please confirm your new password."),
    })
    .superRefine((value, ctx) => {
        if (value.newPassword === value.currentPassword) {
            ctx.addIssue({
                code: "custom",
                path: ["newPassword"],
                message:
                    "New password must be different from your current password.",
            });
        }

        if (
            value.confirmPassword &&
            value.newPassword !== value.confirmPassword
        ) {
            ctx.addIssue({
                code: "custom",
                path: ["confirmPassword"],
                message: "Passwords do not match.",
            });
        }
    });

export const verifyOtpSchema = z.object({
    otp: z
        .string()
        .length(6, "Enter the complete 6-digit verification code.")
        .regex(/^\d{6}$/, "Verification code must contain only digits."),
});

export const twoFactorOtpSchema = z.object({
    code: z.string().regex(/^\d{6}$/, "Enter the complete 6-digit code."),
});

export const passwordSchema = z.object({
    password: z.string().min(1, "Password is required."),
});

export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;
export type VerifyOtpFormValues = z.infer<typeof verifyOtpSchema>;
