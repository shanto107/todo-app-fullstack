import { useChangePasswordForm } from "../../hooks/security/use-change-password-form";

export default function ChangePasswordForm() {
    const form = useChangePasswordForm();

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

                            className="rounded-sm text-sm tracking-wide md:text-sm"
                            labelClassName="text-sm md:text-sm tracking-wide"
                        />
                    )}
                </form.AppField>

                <form.AppField name="newPassword">
                    {(field) => (
                        <field.PasswordInput
                            label="New password"
                            className="rounded-sm text-sm tracking-wide md:text-sm"
                            labelClassName="text-sm md:text-sm tracking-wide"
                        />
                    )}
                </form.AppField>

                <form.AppField name="confirmPassword">
                    {(field) => (
                        <field.PasswordInput
                            label="Confirm new password"
                            className="rounded-sm text-sm tracking-wide md:text-sm"
                            labelClassName="text-sm md:text-sm tracking-wide"
                        />
                    )}
                </form.AppField>

                <form.AppForm>
                    <form.AuthSubmitButton
                        label="Change Password"
                        loadingLabel="Changing password"
                        className="bg-accent/80 dark:bg-chart-4 h-9 w-full rounded-md text-sm font-semibold"
                    />
                </form.AppForm>
            </form>
        </form.AppForm>
    );
}
