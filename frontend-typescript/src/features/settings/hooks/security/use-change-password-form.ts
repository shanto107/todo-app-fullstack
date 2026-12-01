import { useAppForm } from "@/components/common/form/hooks";

import { changePasswordSchema } from "../../schemas/security.schema";
import { useChangePassword } from "./use-change-password";

export function useChangePasswordForm() {
    const mutation = useChangePassword();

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
            await mutation.mutateAsync({
                currentPassword: value.currentPassword,
                newPassword: value.newPassword,
            });

            form.reset();
        },
    });

    return form;
}
