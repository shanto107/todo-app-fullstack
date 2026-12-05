export const PHONE_VERIFICATION_CONFIG = {
    otpLength: 6,
    otpExpiresInSeconds: 5 * 60,
    resendCooldownSeconds: 60,
    maxAttempts: 5,
    maxSendsPerHour: 5,
} as const;
