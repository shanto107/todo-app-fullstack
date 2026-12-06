export const SUCCESS_CODES = {
    PHONE_STATUS_FETCHED: "PHONE_STATUS_FETCHED",
    OTP_SENT: "OTP_SENT",
    PHONE_VERIFIED: "PHONE_VERIFIED",
} as const;

export const successMessage = {
    getPhoneStatus: () => "Phone verification status fetched successfully.",
    sendOtp: () => "Verification code sent successfully.",
    verifyOtp: () => "Phone number verified successfully.",
};
