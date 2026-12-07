import { useMutation, useQueryClient } from "@tanstack/react-query";

import { sendOtp, verifyOtp } from "../../api/phone-verification.api";
import { phoneVerificationQueryKeys } from "../key-factory";

export function useSendOtp() {
    return useMutation({
        mutationFn: sendOtp,
    });
}

export function useVerifyOtp() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: verifyOtp,

        onSuccess: async (result) => {
            if (result.status === "verified") {
                await queryClient.invalidateQueries({
                    queryKey: phoneVerificationQueryKeys.status(),
                });
            }
        },
    });
}
