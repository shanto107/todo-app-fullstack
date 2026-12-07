import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateProfileSettings } from "../../api/profile.api";
import { phoneVerificationQueryKeys, profileQueryKeys } from "../key-factory";

export function useUpdateProfile() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: updateProfileSettings,
        onSuccess: async (updatedProfile) => {
            queryClient.setQueryData(profileQueryKeys.me(), updatedProfile);
            await queryClient.invalidateQueries({
                queryKey: phoneVerificationQueryKeys.status(),
            });
        },
    });
}
