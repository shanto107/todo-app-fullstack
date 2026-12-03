import { cn } from "@/lib/utils";
import { useChangePasswordForm } from "../../hooks/security/use-change-password-form";
import PasswordStrengthIndicator from "./password-strength-indicator";

const formLabelClassName = "font-semibold tracking-wide text-foreground/70";
const formFieldClassName = "rounded-sm font-semibold tracking-wide";

type ChangePasswordFormProps = {
    onSuccess?: () => void;
};

export default function ChangePasswordForm({
    onSuccess,
}: ChangePasswordFormProps) {
    const form = useChangePasswordForm(onSuccess);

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
                <form.AppField name="currentPassword">
                    {(field) => (
                        <field.PasswordInput
                            label="Current password"
                            className={cn(formFieldClassName)}
                            labelClassName={cn(formLabelClassName)}
                        />
                    )}
                </form.AppField>

                <form.AppField name="newPassword">
                    {(field) => (
                        <>
                            <field.PasswordInput
                                label="New password"
                                className={cn(formFieldClassName)}
                                labelClassName={cn(formLabelClassName)}
                            />
                            <PasswordStrengthIndicator
                                password={field.state.value}
                            />
                        </>
                    )}
                </form.AppField>

                <form.AppField name="confirmPassword">
                    {(field) => (
                        <field.PasswordInput
                            label="Confirm new password"
                            className={cn(formFieldClassName)}
                            labelClassName={cn(formLabelClassName)}
                        />
                    )}
                </form.AppField>

                <form.AppForm>
                    <form.AuthSubmitButton
                        label="Change Account Password"
                        loadingLabel="Changing Password"
                        className="bg-accent/80 dark:bg-chart-4 h-9 w-full rounded-md text-sm font-semibold"
                    />
                </form.AppForm>
            </form>
        </form.AppForm>
    );
}
