import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

import { useSendTwoFactorOtp } from "../../hooks/security/use-two-factor";
import { useOtpCountdown } from "../../hooks/security/use-otp-countdown";
import { useTwoFactorForm } from "../../hooks/security/use-two-factor-form";
import { Spinner } from "@/components/ui/spinner";

type TwoFactorFormProps = {
    otpAlreadySent?: boolean;
    onSuccess: () => void;
};

export default function TwoFactorForm({
    otpAlreadySent = false,
    onSuccess,
}: TwoFactorFormProps) {
    const [trustDevice, setTrustDevice] = useState(false);
    const [step, setStep] = useState<"send" | "verify">(
        otpAlreadySent ? "verify" : "send",
    );

    const sendMutation = useSendTwoFactorOtp();
    const countdown = useOtpCountdown(otpAlreadySent ? 60 : 0);

    const { form, message, setMessage, isVerifying } = useTwoFactorForm(
        onSuccess,
        trustDevice,
    );

    function handleSendOtp() {
        setMessage(null);

        sendMutation.mutate(undefined, {
            onSuccess: () => {
                setStep("verify");
                form.reset();
                countdown.start(60);
                toast.success("Verification code sent.");
            },
            onError: () => {
                setMessage(
                    "Unable to send the verification code. Please try again.",
                );
            },
        });
    }

    return (
        <div className="space-y-5">
            {step === "send" ? (
                <div className="space-y-3">
                    <p className="text-muted-foreground text-center text-sm">
                        A 6-digit OTP will be sent to your mobile number.
                    </p>

                    <Button
                        type="button"
                        className="bg-accent/80 dark:bg-chart-4 h-9 w-full rounded-md text-sm font-semibold"
                        onClick={handleSendOtp}
                        disabled={sendMutation.isPending}
                    >
                        {sendMutation.isPending ? (
                            <div className="flex items-center">
                                <Spinner className="mr-2" />
                                <span>Sending code...</span>
                            </div>
                        ) : (
                            "Send verification code"
                        )}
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
                                Enter the 6-digit OTP sent to your mobile number.
                            </p>

                            <form.AppField name="code">
                                {(field) => (
                                    <field.OtpInput
                                        value={field.state.value}
                                        onChange={field.handleChange}
                                        disabled={isVerifying}
                                        error={
                                            field.state.meta.errors.length > 0
                                        }
                                    />
                                )}
                            </form.AppField>

                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="trust-device"
                                    checked={trustDevice}
                                    onCheckedChange={(checked) =>
                                        setTrustDevice(checked === true)
                                    }
                                    className={"rounded-full"}
                                />
                                <label
                                    htmlFor="trust-device"
                                    className="text-muted-foreground text-sm"
                                >
                                    Trust this device for 30 days
                                </label>
                            </div>

                            {message && (
                                <p
                                    role="alert"
                                    className="text-destructive text-center text-sm"
                                >
                                    {message}
                                </p>
                            )}
                        </div>

                        <form.AppForm>
                            <form.AuthSubmitButton
                                label="Verify and continue"
                                loadingLabel="Verifying..."
                                className="bg-accent/80 dark:bg-chart-4 h-9 w-full rounded-md text-sm font-semibold"
                            />
                        </form.AppForm>

                        <div className="flex items-center justify-center gap-1">
                            <span className="text-muted-foreground text-xs">
                                Didn't receive a code?
                            </span>

                            <Button
                                type="button"
                                variant="link"
                                size="sm"
                                className="dark:text-chart-3 h-auto p-0"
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
