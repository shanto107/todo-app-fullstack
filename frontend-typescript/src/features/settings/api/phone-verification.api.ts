import { ENDPOINTS } from "@/constants/endpoints";
import { apiFetch } from "@/lib/api/client";

import {
    type PhoneVerificationStatus,
    type SendOtpResponse,
    type VerifyOtpResponse,
} from "../types/phone-verification.types";

export function getPhoneVerificationStatus() {
    return apiFetch<PhoneVerificationStatus>(
        ENDPOINTS.api.settings.security.phone.status,
    );
}

export function sendOtp(mobileNumber: string) {
    return apiFetch<SendOtpResponse>(
        ENDPOINTS.api.settings.security.phone.sendOtp,
        {
            method: "POST",
            body: JSON.stringify({ mobileNumber }),
        },
    );
}

export function verifyOtp(otp: string) {
    return apiFetch<VerifyOtpResponse>(
        ENDPOINTS.api.settings.security.phone.verifyOtp,
        {
            method: "POST",
            body: JSON.stringify({ otp }),
        },
    );
}
