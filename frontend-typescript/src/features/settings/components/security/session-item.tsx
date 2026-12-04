import { useState } from "react";
import { format, formatDistanceToNow } from "date-fns";
import { Laptop, Monitor, Smartphone, Tablet, Clock, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { UserSession } from "../../types/security.types";
import { getSessionDeviceInfo } from "../../helpers/security/session-device";
import RevokeSessionsDialog from "./revoke-session-dialog";

type SessionItemProps = {
    session: UserSession & { isCurrent: boolean };
    onRevoke: (token: string) => void;
    isRevoking: boolean;
};

export default function SessionItem({
    session,
    onRevoke,
    isRevoking,
}: SessionItemProps) {
    const [open, setOpen] = useState(false);

    const device = getSessionDeviceInfo(session.userAgent);

    const DeviceIcon =
        device.deviceType === "mobile"
            ? Smartphone
            : device.deviceType === "tablet"
              ? Tablet
              : device.deviceType === "desktop"
                ? Laptop
                : Monitor;

    const lastActive = new Date(session.updatedAt);

    const formattedLastActive = formatDistanceToNow(lastActive, {
        addSuffix: true,
    });

    return (
        <>
            <Card className="rounded-sm p-0">
                <CardContent className="space-y-3 p-4">
                    
                    <div className="flex items-start justify-between gap-3">
                        <div className="bg-muted flex size-11 shrink-0 items-center justify-center rounded-md">
                            <DeviceIcon
                                className="text-muted-foreground size-7"
                                strokeWidth={1}
                            />
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex flex-wrap items-start gap-3">
                                <span className="font-medium tracking-wider uppercase">
                                    {device.browser} · {device.operatingSystem}
                                </span>

                                {session.isCurrent && (
                                    <Badge className="bg-primary/10 dark:bg-chart-3 text-primary dark:text-background/70 rounded-sm">
                                        Current device
                                    </Badge>
                                )}
                            </div>

                            <div className="text-muted-foreground flex items-center gap-1 text-xs">
                                <Clock className="size-3.5 shrink-0" />
                                <span title={format(lastActive, "PPpp")}>
                                    Active {formattedLastActive}
                                </span>
                            </div>
                        </div>

                        {!session.isCurrent && (
                            <Button
                                variant="destructive"
                                size="icon"
                                className="text-destructive hover:text-destructive size-6 shrink-0 rounded-full"
                                disabled={isRevoking}
                                onClick={() => setOpen(true)}
                            >
                                <X className="size-3.5" />
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>

            <RevokeSessionsDialog
                open={open}
                onOpenChange={setOpen}
                title="Revoke this session?"
                description={`This will sign out the ${device.browser} session on ${device.operatingSystem}. The device will need to sign in again.`}
                confirmLabel="Revoke session"
                isPending={isRevoking}
                onConfirm={() => {
                    onRevoke(session.token);
                    setOpen(false);
                }}
            />
        </>
    );
}
