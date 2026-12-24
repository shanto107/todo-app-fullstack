import { useState } from "react";

import { useAppForm } from "@/components/common/form/hooks";

import { useVerifyTwoFactorOtp } from "../../hooks/security/use-two-factor";
import { twoFactorOtpSchema } from "../../schemas/security.schema";

export function useTwoFactorForm(
    onSuccess: () => void,
    trustDevice: boolean,
) {
    const [message, setMessage] = useState<string | null>(null);
    const verifyMutation = useVerifyTwoFactorOtp();

    const form = useAppForm({
        defaultValues: {
            code: "",
        },
        validators: {
            onSubmit: twoFactorOtpSchema,
        },
        onSubmit: async ({ value }) => {
            setMessage(null);

            try {
                await verifyMutation.mutateAsync({
                    code: value.code,
                    trustDevice,
                });
                onSuccess();
            } catch {
                setMessage("That code could not be verified. Try again.");
            }
        },
    });

    return {
        form,
        message,
        setMessage,
        isVerifying: verifyMutation.isPending,
    };
}
