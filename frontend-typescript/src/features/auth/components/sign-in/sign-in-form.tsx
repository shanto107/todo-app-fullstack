import { Link, useNavigate } from "react-router";
import { toast } from "sonner";

import { useAppForm } from "@/components/common/form/hooks";
import { authClient } from "@/services/auth-client";
import { signInSchema } from "../../schemas/sign-in-schema";

export default function SignInForm() {
    const navigate = useNavigate();
    const { refetch } = authClient.useSession();

    const form = useAppForm({
        defaultValues: {
            email: "",
            password: "",
        },
        validators: {
            onSubmit: signInSchema,
        },
        onSubmit: async ({ value }) => {
            // await new Promise((resolve) => setTimeout(resolve, 2000));
            const { data, error } = await authClient.signIn.email(value);
            if (error) {
                toast.error("Sign in failed.", {
                    description: error.message,
                });
                return;
            }

            // A 2FA challenge is not a completed sign-in; the client plugin
            // redirects to the verification route from its success hook.
            if (data?.twoFactorRedirect) {
                return;
            }

            await refetch();
            toast.success("Successfully signed in!");
            navigate("/tasks/inbox", { replace: true });
        },
    });

    return (
        <form
            onSubmit={(event) => {
                event.preventDefault();
                event.stopPropagation();
                void form.handleSubmit();
            }}
        >
            <div className="space-y-4">
                <form.AppField name="email">
                    {(field) => (
                        <field.Input
                            label="Email"
                            variant="default"
                            placeholder="you@example.com"
                            className="rounded-sm text-sm tracking-wider md:text-sm"
                            labelClassName="text-sm md:text-sm tracking-wider"
                        />
                    )}
                </form.AppField>
                <form.AppField name="password">
                    {(field) => (
                        <field.PasswordInput
                            label="Password"
                            placeholder="Enter your password"
                            className="rounded-sm text-sm tracking-wider md:text-sm"
                            labelClassName="text-sm md:text-sm tracking-wider"
                        />
                    )}
                </form.AppField>
                <form.AppForm>
                    <form.AuthSubmitButton
                        label="Sign in"
                        loadingLabel="Signing in"
                        className="bg-accent/80 dark:bg-chart-4 h-9 w-full rounded-md text-sm font-semibold"
                    />
                </form.AppForm>
                <Link
                    to="/forgot-password"
                    className="flex w-full justify-end text-sm hover:underline"
                >
                    Forgot password?
                </Link>
            </div>
        </form>
    );
}
