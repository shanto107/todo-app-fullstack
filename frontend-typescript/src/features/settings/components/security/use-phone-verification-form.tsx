import { toast } from "sonner";

import { useAppForm } from "@/components/common/form/hooks";
import { useVerifyOtp } from "../../hooks/security/use-otp";
import { verifyOtpSchema } from "../../schemas/security.schema";

export function usePhoneVerificationForm(onSuccess: () => void) {
    const mutation = useVerifyOtp();

    const form = useAppForm({
        defaultValues: {
            otp: "",
        },
        validators: {
            onSubmit: verifyOtpSchema,
        },
        onSubmit: async ({ value }) => {
            const result = await mutation.mutateAsync(value.otp);

            switch (result.status) {
                case "verified":
                    toast.success("Phone number verified successfully.");
                    onSuccess();
                    break;

                case "invalid_code":
                    toast.error(
                        `Incorrect code. ${result.remainingAttempts} attempt(s) remaining.`,
                    );
                    form.setFieldValue("otp", "");
                    break;

                case "too_many_attempts":
                    toast.error(
                        "Too many incorrect attempts. Request a new code when available.",
                    );
                    form.setFieldValue("otp", "");
                    break;
            }
        },
    });

    return {
        form,
        isVerifying: mutation.isPending,
    };
}
