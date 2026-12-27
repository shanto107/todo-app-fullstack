import { useState } from "react";
import { ScanFace } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Toggle } from "@/components/ui/toggle";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { authClient } from "@/services/auth-client";

import { usePhoneStatus } from "../../hooks/security/use-phone-status";
import { TwoFactorPasswordForm } from "./two-factor-password-form";

export default function TwoFactorCard() {
    const [open, setOpen] = useState(false);
    const [phoneRequiredOpen, setPhoneRequiredOpen] = useState(false);
    const isMobile = useIsMobile();
    const { data: session } = authClient.useSession();
    const {
        data: phoneStatus,
        isPending: isPhoneStatusPending,
        isError: isPhoneStatusError,
        refetch: refetchPhoneStatus,
    } = usePhoneStatus();

    const isEnabled = session?.user.twoFactorEnabled === true;
    const isPhoneVerified = phoneStatus?.mobileVerified === true;
    const action = isEnabled ? "Disable" : "Enable";

    function handleToggle(checked: boolean) {
        if (checked) {
            if (isPhoneVerified) {
                setOpen(true);
            } else {
                setPhoneRequiredOpen(true);
            }
            return;
        }

        setOpen(true);
    }

    function focusPhoneVerificationCard() {
        setPhoneRequiredOpen(false);

        window.setTimeout(() => {
            const phoneCard = document.getElementById("phone-verification");
            phoneCard?.scrollIntoView({ behavior: "smooth", block: "center" });
            phoneCard?.focus({ preventScroll: true });
        }, 150);
    }

    return (
        <>
            <section className="bg-accent-foreground dark:bg-card rounded-lg border p-4 sm:p-5">
                <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-1 dark:gap-3">
                        <div className="dark:bg-muted flex size-14 items-center justify-center rounded-md">
                            <ScanFace
                                className="text-muted-foreground size-8"
                                strokeWidth={1.5}
                            />
                        </div>

                        <div className="min-w-0 space-y-1">
                            <h3 className="text-accent/80 dark:text-chart-2 font-semibold">
                                Two-factor authentication
                            </h3>
                            <p className="text-muted-foreground text-xs tracking-wider">
                                {isEnabled
                                    ? "Your account has an extra sign-in step."
                                    : isPhoneStatusPending
                                      ? "Checking phone verification..."
                                      : isPhoneStatusError
                                        ? "Unable to check phone verification."
                                        : isPhoneVerified
                                          ? "Use a one-time SMS code when signing in."
                                          : "Verify your phone number before enabling 2FA."}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        {isPhoneStatusError && !isEnabled && (
                            <Button
                                variant="link"
                                size="sm"
                                className="h-auto p-0 dark:text-chart-3"
                                onClick={() => void refetchPhoneStatus()}
                            >
                                Retry phone check
                            </Button>
                        )}

                        <Toggle
                            pressed={isEnabled}
                            disabled={
                                !isEnabled &&
                                (isPhoneStatusPending || isPhoneStatusError)
                            }
                            onPressedChange={handleToggle}
                            aria-label={`${action} two-factor authentication`}
                            variant="outline"
                            className="bg-background aria-pressed:bg-accent/80 dark:aria-pressed:bg-chart-3 border-foreground/20 dark:border-foreground/30 focus-visible:ring-ring h-6 w-12 shrink-0 justify-start rounded-full border-1 p-0.5 outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 aria-pressed:border-none"
                        >
                            <span
                                aria-hidden="true"
                                className={`pointer-events-none block size-5 rounded-full shadow-sm transition-transform ${isEnabled ? "bg-background translate-x-6" : "bg-foreground/70 translate-x-0"}`}
                            />
                        </Toggle>
                    </div>
                </div>
            </section>

            <Dialog
                open={phoneRequiredOpen}
                onOpenChange={setPhoneRequiredOpen}
            >
                <DialogContent className="rounded-sm sm:max-w-md">
                    <DialogHeader className="text-left">
                        <DialogTitle className="text-xl tracking-wide">
                            Verify your phone number first
                        </DialogTitle>
                        <DialogDescription
                            className={"font-semibold tracking-wide"}
                        >
                            A verified phone number is required to enable two
                            factor authentication.
                        </DialogDescription>
                    </DialogHeader>
                    <Button
                        onClick={focusPhoneVerificationCard}
                        className="bg-accent/80 dark:bg-chart-4 h-9 w-full rounded-md text-sm font-semibold"
                    >
                        Go to phone verification
                    </Button>
                </DialogContent>
            </Dialog>

            {isMobile ? (
                <Sheet open={open} onOpenChange={setOpen}>
                    <SheetContent
                        side="bottom"
                        className="max-h-[90dvh] overflow-y-auto rounded-t-xl px-5 pb-8"
                    >
                        <SheetHeader className="mb-6 px-0 text-left">
                            <SheetTitle className="text-xl tracking-wide">
                                {action} two-factor authentication
                            </SheetTitle>
                            <SheetDescription>
                                Confirm your account password to{" "}
                                {action.toLowerCase()} SMS-based two-factor
                                authentication.
                            </SheetDescription>
                        </SheetHeader>
                        <TwoFactorPasswordForm
                            enabled={isEnabled}
                            onSuccess={() => setOpen(false)}
                        />
                    </SheetContent>
                </Sheet>
            ) : (
                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogContent className="rounded-sm sm:max-w-md">
                        <DialogHeader className="mb-6 text-left">
                            <DialogTitle className="text-xl tracking-wide">
                                {action} two-factor authentication
                            </DialogTitle>
                            <DialogDescription>
                                Confirm your account password to{" "}
                                {action.toLowerCase()} SMS-based two-factor
                                authentication.
                            </DialogDescription>
                        </DialogHeader>
                        <TwoFactorPasswordForm
                            enabled={isEnabled}
                            onSuccess={() => setOpen(false)}
                        />
                    </DialogContent>
                </Dialog>
            )}
        </>
    );
}
