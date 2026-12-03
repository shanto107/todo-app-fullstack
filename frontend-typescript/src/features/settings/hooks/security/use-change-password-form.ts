import { toast } from "sonner";

import { useAppForm } from "@/components/common/form/hooks";
import { ApiError } from "@/lib/api/api-error";
import { authClient } from "@/services/auth-client";

import { changePasswordSchema } from "../../schemas/security.schema";
import { useChangePassword } from "./use-change-password";

export function useChangePasswordForm(onSuccess?: () => void) {
    const mutation = useChangePassword();
    const { refetch } = authClient.useSession();

    const form = useAppForm({
        defaultValues: {
            currentPassword: "",
            newPassword: "",
            confirmPassword: "",
        },
        validators: {
            onSubmit: changePasswordSchema,
        },

        onSubmit: async ({ value }) => {
            try {
                await mutation.mutateAsync({
                    currentPassword: value.currentPassword,
                    newPassword: value.newPassword,
                });
                form.reset();
                onSuccess?.();
                await authClient.getSession({
                    query: {
                        disableCookieCache: true,
                    },
                });
                await refetch();
            } catch (error) {
                if (!(error instanceof ApiError)) {
                    toast.error(
                        "Failed to change your password. Please try again!",
                    );
                }
            }
        },
    });

    return form;
}
