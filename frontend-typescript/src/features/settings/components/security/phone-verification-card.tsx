import { useState } from "react";
import { BadgeAlert, CheckCircle2, Phone } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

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
import { usePhoneStatus } from "../../hooks/security/use-phone-status";
import { formatMobileNumber } from "../../helpers/security/format-phone-number";
import PhoneVerificationForm from "./phone-verification-form";

export default function PhoneVerificationCard() {
    const [open, setOpen] = useState(false);
    const isMobile = useIsMobile();

    const { data, isPending, isError, refetch } = usePhoneStatus();

    const isVerified = data?.mobileVerified ?? false;
    const mobileNumber = data?.mobileNumber ?? null;

    return (
        <>
            <section
                id="phone-verification"
                tabIndex={-1}
                className="bg-accent-foreground dark:bg-card rounded-lg border p-4 outline-none focus:ring-2 focus:ring-accent sm:p-5"
            >
                <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-1 dark:gap-3">
                        <div className="dark:bg-muted flex size-14 items-center justify-center rounded-md">
                            <Phone
                                className="text-muted-foreground size-8"
                                strokeWidth={1.5}
                            />
                        </div>

                        <div className="min-w-0 space-y-1">
                            <h3 className="text-accent/80 dark:text-chart-2 font-semibold">
                                Phone number
                            </h3>

                            {isPending ? (
                                <p className="text-muted-foreground text-sm">
                                    Loading phone status...
                                </p>
                            ) : isError ? (
                                <p className="text-destructive text-sm">
                                    Unable to load phone status.
                                </p>
                            ) : (
                                <>
                                    <p className="text-muted-foreground text-xs tracking-wider">
                                        {mobileNumber
                                            ? formatMobileNumber(mobileNumber)
                                            : "No phone number added"}
                                    </p>
                                </>
                            )}
                        </div>
                    </div>

                    {isError ? (
                        <Button
                            variant="outline"
                            size="sm"
                            className="rounded-sm"
                            onClick={() => void refetch()}
                        >
                            Retry
                        </Button>
                    ) : !isPending && !isVerified && mobileNumber ? (
                        <Button
                            variant="outline"
                            size="sm"
                            className="rounded-sm"
                            onClick={() => setOpen(true)}
                        >
                            <BadgeAlert className="text-destructive size-4" />
                            {!isMobile && <span className="ml-2">Verify</span>}
                        </Button>
                    ) : (
                        <Badge
                            variant={isVerified ? "success" : "destructive"}
                            className="h-6 rounded-sm bg-green-200 text-green-600 dark:bg-green-300 dark:text-green-800"
                        >
                            <CheckCircle2 className="mr-1 size-3" />
                            <span>{isVerified ? "Verified" : "Not available"}</span>
                        </Badge>
                    )}
                </div>
            </section>

            {isMobile ? (
                <Sheet open={open} onOpenChange={setOpen}>
                    <SheetContent
                        side="bottom"
                        className="max-h-[90dvh] overflow-y-auto rounded-t-xl px-5 pb-8"
                    >
                        <SheetHeader className="mb-4 px-0 text-left">
                            <SheetTitle className="text-xl tracking-wide">
                                Verify Mobile Number
                            </SheetTitle>
                            <SheetDescription
                                className={"tracking-wide capitalize"}
                            >
                                Verified mobile number is used for SMS service.
                            </SheetDescription>
                        </SheetHeader>

                        {mobileNumber && (
                            <PhoneVerificationForm
                                mobileNumber={mobileNumber}
                                onSuccess={() => setOpen(false)}
                            />
                        )}
                    </SheetContent>
                </Sheet>
            ) : (
                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogContent className="rounded-sm sm:max-w-md">
                        <DialogHeader className="mb-4 text-left">
                            <DialogTitle className="text-xl tracking-wide">
                                Verify Mobile Number
                            </DialogTitle>
                            <DialogDescription
                                className={"tracking-wide capitalize"}
                            >
                                Verified mobile number is used for SMS service.
                            </DialogDescription>
                        </DialogHeader>

                        {mobileNumber && (
                            <PhoneVerificationForm
                                mobileNumber={mobileNumber}
                                onSuccess={() => setOpen(false)}
                            />
                        )}
                    </DialogContent>
                </Dialog>
            )}
        </>
    );
}
