import { useMutation } from "@tanstack/react-query";

import { disableTwoFactor, enableTwoFactor } from "../../api/security.api";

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
