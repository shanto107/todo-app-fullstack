import { authClient } from "@/services/auth-client";
import {
    useDisableTwoFactor,
    useEnableTwoFactor,
} from "../../hooks/security/use-two-factor";
import { useAppForm } from "@/components/common/form/hooks";
import { passwordSchema } from "../../schemas/security.schema";
import { toast } from "sonner";

type TwoFactorPasswordFormProps = {
    enabled: boolean;
    onSuccess: () => void;
};

export function TwoFactorPasswordForm({
    enabled,
    onSuccess,
}: TwoFactorPasswordFormProps) {
    const enableMutation = useEnableTwoFactor();
    const disableMutation = useDisableTwoFactor();
    const { refetch } = authClient.useSession();

    const form = useAppForm({
        defaultValues: { password: "" },
        validators: { onSubmit: passwordSchema },
        onSubmit: async ({ value }) => {
            try {
                if (enabled) {
                    await disableMutation.mutateAsync(value.password);
                } else {
                    await enableMutation.mutateAsync(value.password);
                }

                await refetch();
                toast.success(
                    enabled
                        ? "Two-factor authentication disabled."
                        : "Two-factor authentication enabled.",
                );
                form.reset();
                onSuccess();
            } catch (error) {
                toast.error(
                    error instanceof Error
                        ? error.message
                        : `Unable to ${enabled ? "disable" : "enable"} two-factor authentication.`,
                );
            }
        },
    });

    return (
        <form.AppForm>
            <form
                className="space-y-5"
                onSubmit={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    void form.handleSubmit();
                }}
            >
                <form.AppField name="password">
                    {(field) => (
                        <field.PasswordInput
                            label="Account Password"
                            className="rounded-sm font-semibold tracking-wide"
                            labelClassName="font-semibold tracking-wide text-foreground/70"
                        />
                    )}
                </form.AppField>

                <form.AppForm>
                    <form.AuthSubmitButton
                        label={
                            enabled
                                ? "Disable two-factor authentication"
                                : "Enable two-factor authentication"
                        }
                        loadingLabel={enabled ? "Disabling..." : "Enabling..."}
                        className="bg-accent/80 dark:bg-chart-4 h-9 w-full rounded-md text-sm font-semibold"
                    />
                </form.AppForm>
            </form>
        </form.AppForm>
    );
}
