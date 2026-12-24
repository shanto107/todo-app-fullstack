import { authClient } from "@/services/auth-client";

import ChangePasswordCard from "../components/security/change-password-card";
import SessionManagementCard from "../components/security/session-management-card";

import { useSessions } from "../hooks/security/use-sessions";
import { Button } from "@/components/ui/button";
import PhoneVerificationCard from "../components/security/phone-verification-card";
import TwoFactorCard from "../components/security/two-factor-card";

export default function SecurityPage() {
    const { data: currentSession } = authClient.useSession();
    const { data: sessions = [], isPending, isError, refetch } = useSessions();
    const currentSessionId = currentSession?.session.id;

    const sessionItems = sessions.map((session) => ({
        ...session,
        isCurrent: session.id === currentSessionId,
    }));

    const passwordUpdatedAt = currentSession?.user.passwordUpdatedAt ?? null;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-semibold">Account Security</h1>

                <p className="text-muted-foreground text-sm">
                    Manage your password and signed-in devices.
                </p>
            </div>

            <div className="max-w-2xl space-y-4">
                <ChangePasswordCard passwordUpdatedAt={passwordUpdatedAt} />

                <PhoneVerificationCard />

                <TwoFactorCard />

                {isError ? (
                    <div className="dark:bg-card bg-accent-foreground flex flex-col items-center justify-center gap-3 rounded-lg border p-5">
                        <span className="text-muted-foreground text-sm">
                            Unable to load your active sessions.
                        </span>
                        <Button
                            variant="default"
                            className="mt-3 rounded-sm"
                            onClick={() => void refetch()}
                        >
                            Try again
                        </Button>
                    </div>
                ) : (
                    <SessionManagementCard
                        sessions={sessionItems}
                        isPending={isPending}
                    />
                )}
            </div>
        </div>
    );
}
