import { useState } from "react";
import { format } from "date-fns";
import { KeyRound, Pencil } from "lucide-react";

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
import ChangePasswordForm from "./change-password-form";

type PasswordSectionProps = {
    passwordUpdatedAt: Date | string | null;
};

export default function PasswordSection({
    passwordUpdatedAt,
}: PasswordSectionProps) {
    const [open, setOpen] = useState(false);
    const isMobile = useIsMobile();

    const lastChanged = passwordUpdatedAt
        ? format(new Date(passwordUpdatedAt), "MMM d, yyyy")
        : "Not available";

    return (
        <>
            <section className="bg-card rounded-lg border p-4 sm:p-5">
                <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="bg-muted flex size-10 items-center justify-center rounded-md">
                            <KeyRound className="text-muted-foreground size-5" />
                        </div>

                        <div className="space-y-1">
                            <h2 className="font-semibold">Password</h2>
                            <p className="text-muted-foreground text-sm">
                                Last changed: {lastChanged}
                            </p>
                        </div>
                    </div>

                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setOpen(true)}
                    >
                        <Pencil className="mr-2 size-4" />
                        Edit
                    </Button>
                </div>

                <div className="mt-4 border-t pt-4">
                    <div className="flex items-center justify-between">
                        <p className="text-sm font-medium">Password security</p>

                        <Badge variant="secondary">Check when updating</Badge>
                    </div>

                    <p className="text-muted-foreground mt-1 text-sm">
                        Choose a strong, unique password to protect your
                        account.
                    </p>
                </div>
            </section>

            {isMobile ? (
                <Sheet open={open} onOpenChange={setOpen}>
                    <SheetContent
                        side="bottom"
                        className="max-h-[90dvh] overflow-y-auto rounded-t-2xl px-5 pb-8"
                    >
                        <SheetHeader className="mb-6 text-left">
                            <SheetTitle>Change password</SheetTitle>
                            <SheetDescription>
                                Enter your current password and choose a new
                                one.
                            </SheetDescription>
                        </SheetHeader>

                        <ChangePasswordForm />
                    </SheetContent>
                </Sheet>
            ) : (
                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogContent className="sm:max-w-md">
                        <DialogHeader>
                            <DialogTitle>Change password</DialogTitle>
                            <DialogDescription>
                                Enter your current password and choose a new
                                one.
                            </DialogDescription>
                        </DialogHeader>

                        <ChangePasswordForm />
                    </DialogContent>
                </Dialog>
            )}
        </>
    );
}
