import { useState } from "react";
import { format } from "date-fns";
import { KeyRound, Pencil } from "lucide-react";

import { Button } from "@/components/ui/button";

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
import ChangePasswordForm from "./change-password-form";
import { Badge } from "@/components/ui/badge";

type PasswordSectionProps = {
    passwordUpdatedAt: Date | string | null;
};

export default function ChangePasswordCard({
    passwordUpdatedAt,
}: PasswordSectionProps) {
    const [open, setOpen] = useState(false);
    const isMobile = useIsMobile();

    const lastChanged = passwordUpdatedAt
        ? format(new Date(passwordUpdatedAt), "MMM d, yyyy 'at' h:mm a")
        : "Not updated";

    return (
        <>
            <section className="bg-accent-foreground dark:bg-card rounded-lg border p-4 sm:p-5">
                <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-1 dark:gap-3">
                        <div className="dark:bg-muted flex size-14 items-center justify-center rounded-md">
                            <KeyRound
                                className="text-muted-foreground size-8"
                                strokeWidth={1.5}
                            />
                        </div>

                        <div className="space-y-1">
                            <h3 className="text-accent/80 dark:text-chart-2 font-semibold">
                                Password
                            </h3>
                            {passwordUpdatedAt ? (
                                <Badge
                                    variant={"success"}
                                    className="rounded-sm bg-green-200 text-green-600 dark:bg-green-300 dark:text-green-800"
                                >
                                    Updated: {lastChanged}
                                </Badge>
                            ) : (
                                <Badge
                                    variant={"destructive"}
                                    className="rounded-sm"
                                >
                                    {lastChanged}
                                </Badge>
                            )}
                        </div>
                    </div>

                    <Button
                        variant={"outline"}
                        size="sm"
                        onClick={() => setOpen(true)}
                        className={"rounded-sm"}
                    >
                        <Pencil className="size-4" />
                        {!isMobile && <span className="ml-2">Change</span>}
                    </Button>
                </div>
            </section>

            {isMobile ? (
                <Sheet open={open} onOpenChange={setOpen}>
                    <SheetContent
                        side="bottom"
                        className="max-h-[90dvh] overflow-y-auto rounded-t-xl px-5 pb-8"
                    >
                        <SheetHeader className="mb-6 px-0 text-left">
                            <SheetTitle className={"text-xl tracking-wide"}>
                                Change password
                            </SheetTitle>
                            <SheetDescription>
                                Enter your current password and choose a new
                                one.
                            </SheetDescription>
                        </SheetHeader>
                        <ChangePasswordForm onSuccess={() => setOpen(false)} />
                    </SheetContent>
                </Sheet>
            ) : (
                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogContent className="rounded-sm sm:max-w-md">
                        <DialogHeader className="mb-6 px-0 text-left">
                            <DialogTitle className={"text-xl tracking-wide"}>
                                Change password
                            </DialogTitle>
                            <DialogDescription>
                                Enter your current password and choose a new
                                one.
                            </DialogDescription>
                        </DialogHeader>

                        <ChangePasswordForm onSuccess={() => setOpen(false)} />
                    </DialogContent>
                </Dialog>
            )}
        </>
    );
}
