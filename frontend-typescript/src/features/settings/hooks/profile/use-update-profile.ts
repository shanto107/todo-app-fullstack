import { useMutation, useQueryClient } from "@tanstack/react-query";

import { authClient } from "@/services/auth-client";

import { updateProfileSettings } from "../../api/profile.api";
import { phoneVerificationQueryKeys, profileQueryKeys } from "../key-factory";

export function useUpdateProfile() {
    const queryClient = useQueryClient();
    const { refetch: refetchSession } = authClient.useSession();

    return useMutation({
        mutationFn: updateProfileSettings,
        onSuccess: async (updatedProfile) => {
            queryClient.setQueryData(profileQueryKeys.me(), updatedProfile);
            await queryClient.invalidateQueries({
                queryKey: phoneVerificationQueryKeys.status(),
            });
            await authClient.getSession({
                query: { disableCookieCache: true },
            });
            await refetchSession();
        },
    });
}
