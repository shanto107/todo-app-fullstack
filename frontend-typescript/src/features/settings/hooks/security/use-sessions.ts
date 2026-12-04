import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
    getSessions,
    revokeAllSessions,
    revokeOtherSessions,
    revokeSession,
} from "../../api/security.api";
import { sessionQueryKeys } from "../preferences/key-factory";

export function useSessions() {
    return useQuery({
        queryKey: sessionQueryKeys.list(),
        queryFn: getSessions,
    });
}

export function useRevokeSession() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: revokeSession,

        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: sessionQueryKeys.list(),
            });

            toast.success("Session revoked successfully.");
        },
    });
}

export function useRevokeOtherSessions() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: revokeOtherSessions,

        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: sessionQueryKeys.list(),
            });

            toast.success("Other sessions revoked successfully.");
        },
    });
}

export function useRevokeAllSessions() {
    return useMutation({
        mutationFn: revokeAllSessions,

        onSuccess: () => {
            toast.success("All sessions revoked successfully.");
        },
    });
}
