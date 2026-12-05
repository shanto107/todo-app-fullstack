import { DB } from "#src/db/index.js";

export type Tx = Parameters<Parameters<DB["transaction"]>[0]>[0];

export type Account = {
    id: string;
    mobileNumber: string | null;
    mobileNumberVerified: boolean;
} | null;

export type CreateChallengeInput = {
    userId: string;
    codeHash: string;
    expiresAt: Date;
    now: Date;
    cooldownSeconds: number;
    maxSendsPerHour: number;
    mobileNumber: string;
};

export type VerifyChallengeInput = {
    userId: string;
    otp: string;
    secret: string;
    maxAttempts: number;
    now: Date;
};
