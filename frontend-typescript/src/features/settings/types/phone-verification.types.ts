export type PhoneVerificationStatus = {
    status: "success";
    mobileNumber: string | null;
    mobileVerified: boolean;
};

export type SendOtpResponse =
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

export type VerifyOtpResponse =
    | { status: "verified" }
    | {
          status: "invalid_code" | "too_many_attempts";
          remainingAttempts: number;
      };
