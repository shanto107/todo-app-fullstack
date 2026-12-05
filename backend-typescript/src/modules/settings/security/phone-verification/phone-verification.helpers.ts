import { createHmac, randomInt, timingSafeEqual } from "crypto";

import { phoneVerification } from "#src/db/schema/phone-verification.js";

import { Account } from "./phone-verification.types.js";

export function generateOtp(): string {
    return randomInt(0, 1_000_000).toString().padStart(6, "0");
}

export function hashOtp(userId: string, otp: string, secret: string): string {
    return createHmac("sha256", secret)
        .update(`${userId}-${otp}`)
        .digest("hex");
}

export function verifyOtp(
    userId: string,
    otp: string,
    secret: string,
    storedHash: string,
): boolean {
    if (!/^\d{6}$/.test(otp) || !/^[a-f0-9]{64}$/i.test(storedHash)) {
        return false;
    }

    const userHash = hashOtp(userId, otp, secret);
    const userHashBuffer = Buffer.from(userHash, "hex");
    const storedHashBuffer = Buffer.from(storedHash, "hex");

    if (userHashBuffer.length !== storedHashBuffer.length) {
        return false;
    }

    return timingSafeEqual(userHashBuffer, storedHashBuffer);
}

export function getAccountStatus(account: Account) {
    if (!account) return "not_found" as const;
    if (!account.mobileNumber) return "no_mobile_number" as const;
    if (account.mobileNumberVerified) return "already_verified" as const;

    return null;
}

export function getChallengeStatus(
    challenge: typeof phoneVerification.$inferSelect | null,
    now: Date,
    maxAttempts: number,
) {
    if (!challenge) return "no_active_challenge" as const;
    if (challenge.attempts >= maxAttempts) {
        return "too_many_attempts" as const;
    }
    if (challenge.expiresAt <= now) return "expired" as const;

    return null;
}

export function calculateRetryAfter(
    createdAt: Date,
    now: Date,
    windowSeconds: number,
) {
    return Math.max(
        1,
        Math.ceil(
            (createdAt.getTime() + windowSeconds * 1000 - now.getTime()) / 1000,
        ),
    );
}

export function maskMobileNumber(mobileNumber: string) {
    const visibleDigits = 4;

    return (
        "*".repeat(Math.max(0, mobileNumber.length - visibleDigits)) +
        mobileNumber.slice(-visibleDigits)
    );
}
