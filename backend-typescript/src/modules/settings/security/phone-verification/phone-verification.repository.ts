import { and, asc, desc, eq, gt, gte, isNull, lt, sql } from "drizzle-orm";

import type { DB } from "#src/db/index.js";
import { user } from "#src/db/schema/auth-schema.js";
import { phoneVerification } from "#src/db/schema/phone-verification.js";

import { PHONE_VERIFICATION_CONFIG } from "./phone-verification.constants.js";
import {
    calculateRetryAfter,
    getAccountStatus,
    getChallengeStatus,
    verifyOtp,
} from "./phone-verification.helpers.js";
import type {
    CreateChallengeInput,
    Tx,
    VerifyChallengeInput,
} from "./phone-verification.types.js";

export function createPhoneVerificationRepository(db: DB) {
    async function getPhoneNumberStatus(userId: string) {
        const result = await db.query.user.findFirst({
            where: eq(user.id, userId),
            columns: {
                id: true,
                mobileNumber: true,
                mobileNumberVerified: true,
            },
        });
        return result ?? null;
    }

    async function lockUserAccount(tx: Tx, userId: string) {
        const [account] = await tx
            .select({
                id: user.id,
                mobileNumber: user.mobileNumber,
                mobileNumberVerified: user.mobileNumberVerified,
            })
            .from(user)
            .where(eq(user.id, userId))
            .for("update");

        return account ?? null;
    }

    async function getLatestChallenge(tx: Tx, userId: string) {
        const [challenge] = await tx
            .select({
                createdAt: phoneVerification.createdAt,
            })
            .from(phoneVerification)
            .where(eq(phoneVerification.userId, userId))
            .orderBy(desc(phoneVerification.createdAt))
            .limit(1);

        return challenge ?? null;
    }

    async function getActiveChallenge(tx: Tx, userId: string, now: Date) {
        const [challenge] = await tx
            .select()
            .from(phoneVerification)
            .where(
                and(
                    eq(phoneVerification.userId, userId),
                    isNull(phoneVerification.consumedAt),
                    gt(phoneVerification.expiresAt, now),
                ),
            )
            .orderBy(desc(phoneVerification.createdAt))
            .limit(1);

        return challenge ?? null;
    }

    async function countRecentChallenges(tx: Tx, userId: string, since: Date) {
        const [result] = await tx
            .select({
                count: sql<number>`count(*)::int`,
            })
            .from(phoneVerification)
            .where(
                and(
                    eq(phoneVerification.userId, userId),
                    gte(phoneVerification.createdAt, since),
                ),
            );
        return result?.count ?? 0;
    }

    async function getOldestRecentChallenge(
        tx: Tx,
        userId: string,
        since: Date,
    ) {
        const [challenge] = await tx
            .select({
                createdAt: phoneVerification.createdAt,
            })
            .from(phoneVerification)
            .where(
                and(
                    eq(phoneVerification.userId, userId),
                    gte(phoneVerification.createdAt, since),
                ),
            )
            .orderBy(asc(phoneVerification.createdAt))
            .limit(1);

        return challenge ?? null;
    }

    async function expirePreviousChallenges(tx: Tx, userId: string, now: Date) {
        await tx
            .update(phoneVerification)
            .set({
                expiresAt: now,
            })
            .where(
                and(
                    eq(phoneVerification.userId, userId),
                    isNull(phoneVerification.consumedAt),
                    gt(phoneVerification.expiresAt, now),
                ),
            );
    }

    async function insertChallenge(
        tx: Tx,
        input: {
            userId: string;
            codeHash: string;
            expiresAt: Date;
            now: Date;
            mobileNumber: string;
        },
    ) {
        const [challenge] = await tx
            .insert(phoneVerification)
            .values({
                userId: input.userId,
                codeHash: input.codeHash,
                expiresAt: input.expiresAt,
                createdAt: input.now,
                mobileNumber: input.mobileNumber,
            })
            .returning({
                id: phoneVerification.id,
            });

        return challenge;
    }

    async function incrementChallengeAttempts(
        tx: Tx,
        userId: string,
        challengeId: string,
        attempts: number,
        maxAttempts: number,
        now: Date,
    ) {
        const [updated] = await tx
            .update(phoneVerification)
            .set({
                attempts,
                ...(attempts >= maxAttempts ? { expiresAt: now } : {}),
            })
            .where(
                and(
                    eq(phoneVerification.userId, userId),
                    eq(phoneVerification.id, challengeId),
                    isNull(phoneVerification.consumedAt),
                    lt(phoneVerification.attempts, maxAttempts),
                    gt(phoneVerification.expiresAt, now),
                ),
            )
            .returning({ id: phoneVerification.id });

        return Boolean(updated);
    }

    async function invalidateChallengeWithChallengeId(
        tx: Tx,
        challengeId: string,
        now: Date,
    ) {
        await tx
            .update(phoneVerification)
            .set({ expiresAt: now })
            .where(
                and(
                    eq(phoneVerification.id, challengeId),
                    isNull(phoneVerification.consumedAt),
                    gt(phoneVerification.expiresAt, now),
                ),
            );
    }

    async function consumeChallenge(
        tx: Tx,
        challengeId: string,
        now: Date,
        maxAttempts: number,
    ) {
        const [consumed] = await tx
            .update(phoneVerification)
            .set({ consumedAt: now })
            .where(
                and(
                    eq(phoneVerification.id, challengeId),
                    isNull(phoneVerification.consumedAt),
                    gt(phoneVerification.expiresAt, now),
                    lt(phoneVerification.attempts, maxAttempts),
                ),
            )
            .returning({
                id: phoneVerification.id,
            });

        return consumed ?? null;
    }

    async function markMobileNumberVerified(tx: Tx, userId: string) {
        await tx
            .update(user)
            .set({ mobileNumberVerified: true })
            .where(eq(user.id, userId));
    }

    async function createChallenge(input: CreateChallengeInput) {
        return db.transaction(async (tx) => {
            // 1. Lock and validate account.
            const account = await lockUserAccount(tx, input.userId);

            if (!account) {
                return { status: "not_found" as const };
            }
            if (!account.mobileNumber) {
                return { status: "no_mobile_number" as const };
            }

            if (account.mobileNumber !== input.mobileNumber) {
                return { status: "mobile_number_mismatch" as const };
            }

            const accountStatus = getAccountStatus(account);
            if (accountStatus) {
                return { status: accountStatus };
            }

            // 2. Enforce resend cooldown.
            const latestChallenge = await getLatestChallenge(tx, input.userId);

            if (latestChallenge) {
                const elapsedSeconds =
                    (input.now.getTime() -
                        latestChallenge.createdAt.getTime()) /
                    1000;
                if (elapsedSeconds < input.cooldownSeconds) {
                    return {
                        status: "cooldown" as const,
                        retryAfterSeconds: Math.ceil(
                            input.cooldownSeconds - elapsedSeconds,
                        ),
                    };
                }
            }

            // 3. Enforce hourly send limit.
            const hourAgo = new Date(input.now.getTime() - 60 * 60 * 1000);
            const sendsLastHour = await countRecentChallenges(
                tx,
                input.userId,
                hourAgo,
            );

            if (sendsLastHour >= input.maxSendsPerHour) {
                const oldestChallenge = await getOldestRecentChallenge(
                    tx,
                    input.userId,
                    hourAgo,
                );
                const hour = 60 * 60;
                return {
                    status: "rate_limited" as const,
                    retryAfterSeconds: oldestChallenge
                        ? calculateRetryAfter(
                              oldestChallenge.createdAt,
                              input.now,
                              hour,
                          )
                        : hour,
                };
            }

            // 4. Expire previous challenges.
            await expirePreviousChallenges(tx, input.userId, input.now);

            // 5. Create new challenge.
            const challenge = await insertChallenge(tx, {
                userId: input.userId,
                codeHash: input.codeHash,
                expiresAt: input.expiresAt,
                now: input.now,
                mobileNumber: account.mobileNumber,
            });

            if (!challenge) {
                throw new Error(
                    "Failed to create phone verification challenge",
                );
            }

            return {
                status: "created" as const,
                challengeId: challenge.id,
                mobileNumber: account.mobileNumber,
            };
        });
    }

    async function verifyChallenge(input: VerifyChallengeInput) {
        return db.transaction(async (tx) => {
            // 1. Lock and validate account.
            const account = await lockUserAccount(tx, input.userId);

            if (!account) {
                return { status: "not_found" as const };
            }
            if (!account.mobileNumber) {
                return { status: "no_mobile_number" as const };
            }

            const accountStatus = getAccountStatus(account);
            if (accountStatus) {
                return { status: accountStatus };
            }

            // 2. Retrieve and validate challenge.
            const challenge = await getActiveChallenge(
                tx,
                input.userId,
                input.now,
            );

            if (!challenge) {
                return { status: "no_active_challenge" as const };
            }

            if (challenge.mobileNumber !== account.mobileNumber) {
                await invalidateChallengeWithChallengeId(
                    tx,
                    challenge.id,
                    input.now,
                );
                return { status: "mobile_number_changed" as const };
            }

            const challengeStatus = getChallengeStatus(
                challenge,
                input.now,
                input.maxAttempts,
            );

            if (challengeStatus) {
                return { status: challengeStatus };
            }

            // 3. Verify submitted OTP.
            const isValid = verifyOtp(
                input.userId,
                input.otp,
                input.secret,
                challenge.codeHash,
                PHONE_VERIFICATION_CONFIG.otpLength,
            );

            if (!isValid) {
                const attempts = challenge.attempts + 1;

                const updated = await incrementChallengeAttempts(
                    tx,
                    input.userId,
                    challenge.id,
                    attempts,
                    input.maxAttempts,
                    input.now,
                );

                if (!updated) {
                    return { status: "no_active_challenge" as const };
                }

                return {
                    status:
                        attempts >= input.maxAttempts
                            ? ("too_many_attempts" as const)
                            : ("invalid_code" as const),
                    remainingAttempts: Math.max(
                        0,
                        input.maxAttempts - attempts,
                    ),
                };
            }

            // consume challenge
            const consumed = await consumeChallenge(
                tx,
                challenge.id,
                input.now,
                input.maxAttempts,
            );

            if (!consumed) {
                return { status: "no_active_challenge" as const };
            }

            await markMobileNumberVerified(tx, input.userId);

            return {
                status: "verified" as const,
            };
        });
    }

    async function invalidateChallenge(
        userId: string,
        challengeId: string,
        now: Date,
    ) {
        return db.transaction(async (tx) => {
            const account = await lockUserAccount(tx, userId);

            if (!account) return false;

            const [invalidated] = await tx
                .update(phoneVerification)
                .set({ expiresAt: now })
                .where(
                    and(
                        eq(phoneVerification.id, challengeId),
                        eq(phoneVerification.userId, userId),
                        isNull(phoneVerification.consumedAt),
                        gt(phoneVerification.expiresAt, now),
                    ),
                )
                .returning({ id: phoneVerification.id });

            return Boolean(invalidated);
        });
    }

    return {
        getPhoneNumberStatus,
        createChallenge,
        verifyChallenge,
        invalidateChallenge,
    };
}

export type PhoneVerificationRepository = ReturnType<
    typeof createPhoneVerificationRepository
>;
