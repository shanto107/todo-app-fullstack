import { useMutation, useQueryClient } from "@tanstack/react-query";

import { resetProfileImage, uploadProfileImage } from "../../api/profile.api";
import { profileQueryKeys } from "../preferences/key-factory";

export function useUploadProfileImage() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: uploadProfileImage,

        onSuccess: (updatedProfile) => {
            queryClient.setQueryData(profileQueryKeys.me(), updatedProfile);
        },
    });
}

export function useResetProfileImage() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: resetProfileImage,

        onSuccess: (updatedProfile) => {
            queryClient.setQueryData(profileQueryKeys.me(), updatedProfile);
        },
    });
}
