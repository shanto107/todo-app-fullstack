import { useMutation } from "@tanstack/react-query";

import {
    disableTwoFactor,
    enableTwoFactor,
    sendTwoFactorOtp,
    verifyTwoFactorOtp,
} from "../../api/security.api";

export function useEnableTwoFactor() {
    return useMutation({
        mutationFn: enableTwoFactor,
    });
}

export function useDisableTwoFactor() {
    return useMutation({
        mutationFn: disableTwoFactor,
    });
}

export function useSendTwoFactorOtp() {
    return useMutation({
        mutationFn: sendTwoFactorOtp,
    });
}

export function useVerifyTwoFactorOtp() {
    return useMutation({
        mutationFn: ({
            code,
            trustDevice,
        }: {
            code: string;
            trustDevice: boolean;
        }) => verifyTwoFactorOtp(code, trustDevice),
    });
}
