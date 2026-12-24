import { useState } from "react";

import { Button } from "@/components/ui/button";
import { useSendOtp } from "../../hooks/security/use-otp";
import { useOtpCountdown } from "../../hooks/security/use-otp-countdown";
import { formatMobileNumber } from "../../helpers/security/format-phone-number";
import { usePhoneVerificationForm } from "./use-phone-verification-form";

type PhoneVerificationFormProps = {
    mobileNumber: string;
    onSuccess: () => void;
};

export default function PhoneVerificationForm({
    mobileNumber,
    onSuccess,
}: PhoneVerificationFormProps) {
    const [step, setStep] = useState<"send" | "verify">("send");
    const [message, setMessage] = useState<string | null>(null);
    const [attemptsExhausted, setAttemptsExhausted] = useState(false);

    const sendMutation = useSendOtp();
    const countdown = useOtpCountdown();

    const { form, isVerifying } = usePhoneVerificationForm(onSuccess);

    function handleSendOtp() {
        setMessage(null);

        sendMutation.mutate(mobileNumber, {
            onSuccess: (result) => {
                switch (result.status) {
                    case "sent":
                        setStep("verify");
                        setAttemptsExhausted(false);
                        form.reset();

                        countdown.start(result.resendAfterSeconds);
                        break;

                    case "cooldown":
                    case "rate_limited":
                        setStep("verify");
                        countdown.start(result.retryAfterSeconds);

                        setMessage(
                            result.status === "cooldown"
                                ? "A code was recently requested. Enter the code you received."
                                : "You have reached the request limit. Try again when the cooldown ends.",
                        );
                        break;
                }
            },
        });
    }

    return (
        <div className="space-y-5">
            <div className="bg-muted/50 rounded-md p-3">
                <p className="text-muted-foreground text-sm tracking-wide">
                    Account phone number
                </p>
                <p className="mt-1 font-medium">
                    {formatMobileNumber(mobileNumber)}
                </p>
            </div>

            {step === "send" ? (
                <div className="space-y-3">
                    <p
                        className={
                            "text-muted-foreground tracking-wide capitalize"
                        }
                    >
                        6-digit Otp will be sent to your phone number.
                    </p>

                    <Button
                        type="button"
                        className="bg-accent/80 dark:bg-chart-4 h-9 w-full rounded-md text-sm font-semibold"
                        onClick={handleSendOtp}
                        disabled={sendMutation.isPending}
                    >
                        {sendMutation.isPending
                            ? "Sending code..."
                            : "Send verification code"}
                    </Button>
                </div>
            ) : (
                <form.AppForm>
                    <form
                        className="space-y-5"
                        onSubmit={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            void form.handleSubmit();
                        }}
                    >
                        <div className="space-y-3">
                            <p className="text-muted-foreground text-center text-sm">
                                Enter the six-digit code sent to your phone.
                            </p>

                            <form.AppField name="otp">
                                {(field) => (
                                    <field.OtpInput
                                        value={field.state.value}
                                        onChange={field.handleChange}
                                        disabled={
                                            isVerifying || attemptsExhausted
                                        }
                                        error={
                                            field.state.meta.errors.length > 0
                                        }
                                    />
                                )}
                            </form.AppField>

                            {message && (
                                <p
                                    role="status"
                                    aria-live="polite"
                                    className="text-destructive text-center tracking-wide"
                                >
                                    {message}
                                </p>
                            )}
                        </div>

                        <form.AppForm>
                            <form.AuthSubmitButton
                                label="Verify phone number"
                                loadingLabel="Verifying..."
                                disabled={attemptsExhausted}
                                className="bg-accent/80 dark:bg-chart-4 h-9 w-full rounded-md text-sm font-semibold"
                            />
                        </form.AppForm>

                        <div className="flex items-center justify-center gap-1 text-sm">
                            <span className="text-muted-foreground">
                                Didn't receive a code?
                            </span>

                            <Button
                                type="button"
                                variant="link"
                                size="sm"
                                className="text-accent/80 dark:text-chart-3 h-auto p-0"
                                disabled={
                                    sendMutation.isPending ||
                                    countdown.remainingSeconds > 0
                                }
                                onClick={handleSendOtp}
                            >
                                {countdown.remainingSeconds > 0
                                    ? `Resend in ${countdown.formattedTime}`
                                    : "Resend code"}
                            </Button>
                        </div>
                    </form>
                </form.AppForm>
            )}
        </div>
    );
}
