import type { Request, Response } from "express";

import { DB } from "#src/db/index.js";
import type { AuthSession } from "#src/utils/auth/auth.js";

import type {
    SendOtpInput,
    VerifyOtpInput,
} from "./phone-verification.schema.js";

export type AuthenticatedPhoneVerificationResponse = Response<
    unknown,
    { auth: AuthSession }
>;

export type GetPhoneStatusRequest = Request;

export type SendOtpRequest = Request<
    Record<string, never>,
    unknown,
    SendOtpInput
>;

export type VerifyOtpRequest = Request<
    Record<string, never>,
    unknown,
    VerifyOtpInput
>;

export type Tx = Parameters<Parameters<DB["transaction"]>[0]>[0];

export type SendOtpResult =
    | {
          status: "sent";
          mobileNumber: string;
          expiresInSeconds: number;
          resendAfterSeconds: number;
      }
    | {
          status: "cooldown" | "rate_limited";
          retryAfterSeconds: number;
      };

export type VerifyOtpResult =
    | { status: "verified" }
    | {
          status: "invalid_code" | "too_many_attempts";
          remainingAttempts: number;
      };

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
