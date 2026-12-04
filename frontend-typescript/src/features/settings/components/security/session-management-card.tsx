import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { LogOut, MonitorSmartphone, ShieldAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";

import {
    useRevokeAllSessions,
    useRevokeOtherSessions,
    useRevokeSession,
} from "../../hooks/security/use-sessions";

import SessionItem from "./session-item";
import type { UserSession } from "../../types/security.types";
import RevokeSessionsDialog from "./revoke-session-dialog";

type SessionManagementCardProps = {
    sessions: (UserSession & { isCurrent: boolean })[];
    isPending: boolean;
};

export default function SessionManagementCard({
    sessions,
    isPending,
}: SessionManagementCardProps) {
    const navigate = useNavigate();

    const [revokeOthersOpen, setRevokeOthersOpen] = useState(false);
    const [revokeAllOpen, setRevokeAllOpen] = useState(false);

    const revokeSessionMutation = useRevokeSession();
    const revokeOthersMutation = useRevokeOtherSessions();
    const revokeAllMutation = useRevokeAllSessions();

    const sortedSessions = useMemo(() => {
        return [...sessions].sort((a, b) => {
            if (a.isCurrent !== b.isCurrent) {
                return a.isCurrent ? -1 : 1;
            }

            return (
                new Date(b.updatedAt).getTime() -
                new Date(a.updatedAt).getTime()
            );
        });
    }, [sessions]);

    async function handleRevokeAll() {
        try {
            await revokeAllMutation.mutateAsync();
            navigate("/sign-in", { replace: true });
        } catch {
            // Global mutation error handler displays the error.
        }
    }

    return (
        <>
            <Card className="bg-accent-foreground dark:bg-card rounded-sm">
                <CardHeader>
                    <div className="flex items-center gap-3">
                        <div className="dark:bg-muted flex size-14 items-center justify-center rounded-md">
                            <MonitorSmartphone
                                className="text-muted-foreground size-10 dark:size-8"
                                strokeWidth={1.2}
                            />
                        </div>

                        <div className="space-y-1">
                            <CardTitle className="text-accent/80 dark:text-chart-2 text-[1rem] font-semibold">
                                Active sessions
                            </CardTitle>
                            <CardDescription className="text-foreground/70 font-semibold tracking-wider">
                                Manage devices currently signed in to your
                                account.
                            </CardDescription>
                        </div>
                    </div>
                </CardHeader>

                <CardContent className="space-y-2">
                    <Accordion>
                        <AccordionItem value="sessions">
                            <AccordionTrigger className="text-muted-foreground hover:text-foreground/80 hover:no-underline">
                                <div className="flex items-center justify-between">
                                    <p className="text-sm font-medium">
                                        {sessions.length}{" "}
                                        {sessions.length === 1
                                            ? "session"
                                            : "sessions"}
                                    </p>
                                </div>
                            </AccordionTrigger>

                            <AccordionContent className="px-1">
                                {isPending ? (
                                    <div className="text-muted-foreground py-8 text-center text-sm">
                                        Loading active sessions...
                                    </div>
                                ) : sessions.length === 0 ? (
                                    <div className="text-muted-foreground py-8 text-center text-sm">
                                        No active sessions found.
                                    </div>
                                ) : (
                                    <div className="space-y-3 pt-2">
                                        {sortedSessions.map((session) => (
                                            <SessionItem
                                                key={session.id}
                                                session={session}
                                                onRevoke={(token) =>
                                                    revokeSessionMutation.mutate(
                                                        token,
                                                    )
                                                }
                                                isRevoking={
                                                    revokeSessionMutation.isPending
                                                }
                                            />
                                        ))}
                                    </div>
                                )}
                            </AccordionContent>
                        </AccordionItem>
                    </Accordion>

                    <div className="space-y-3">
                        <div className="flex flex-col gap-4 md:flex-row md:justify-between">
                            <Button
                                variant="outline"

                                disabled={
                                    isPending ||
                                    sessions.length <= 1 ||
                                    revokeOthersMutation.isPending
                                }
                                onClick={() => setRevokeOthersOpen(true)}
                                className="h-10 rounded-sm text-sm tracking-wide md:h-8"
                            >
                                <LogOut className="mr-2 size-4.5" />
                                Sign out other devices
                            </Button>

                            <Button
                                variant="destructive"
                                disabled={
                                    isPending ||
                                    sessions.length === 0 ||
                                    revokeAllMutation.isPending
                                }
                                onClick={() => setRevokeAllOpen(true)}
                                className="h-10 rounded-sm text-sm tracking-wide md:h-8"
                            >
                                <ShieldAlert className="mr-2 size-4.5" />
                                Sign out everywhere
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <RevokeSessionsDialog
                open={revokeOthersOpen}
                onOpenChange={setRevokeOthersOpen}
                title="Sign out other devices?"
                description="All other active sessions will be revoked. Your current device will remain signed in."
                confirmLabel="Sign out other devices"
                isPending={revokeOthersMutation.isPending}
                onConfirm={() => {
                    revokeOthersMutation.mutate(undefined, {
                        onSuccess: () => setRevokeOthersOpen(false),
                    });
                }}
            />

            <RevokeSessionsDialog
                open={revokeAllOpen}
                onOpenChange={setRevokeAllOpen}
                title="Sign out everywhere?"
                description="This will revoke all active sessions, including this device. You will need to sign in again."
                confirmLabel="Sign out everywhere"
                isPending={revokeAllMutation.isPending}
                onConfirm={() => {
                    void handleRevokeAll();
                }}
            />
        </>
    );
}
