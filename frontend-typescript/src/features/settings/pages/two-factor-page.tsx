import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { toast } from "sonner";

import PageSpinner from "@/components/common/loading/page-spinner";
import { Button } from "@/components/ui/button";
import { authClient } from "@/services/auth-client";

import TwoFactorForm from "../components/security/two-factor-form";
import { useSendTwoFactorOtp } from "../hooks/security/use-two-factor";
import { Card } from "@/components/ui/card";

export default function TwoFactorPage() {
    const navigate = useNavigate();
    const { data: session, isPending: isSessionPending } =
        authClient.useSession();
    const sendOtp = useSendTwoFactorOtp();
    const challengeRequestStarted = useRef(false);
    const [hasValidChallenge, setHasValidChallenge] = useState(false);
    const [hasInvalidChallenge, setHasInvalidChallenge] = useState(false);

    useEffect(() => {
        if (isSessionPending || session || challengeRequestStarted.current) {
            return;
        }

        challengeRequestStarted.current = true;
        sendOtp.mutate(undefined, {
            onSuccess: () => setHasValidChallenge(true),
            onError: () => setHasInvalidChallenge(true),
        });
    }, [isSessionPending, session, sendOtp]);

    if (
        isSessionPending ||
        (!session && !hasValidChallenge && !hasInvalidChallenge)
    ) {
        return <PageSpinner />;
    }

    if (session?.user.emailVerified === false) {
        return <Navigate to="/verify-email" replace />;
    }

    if (session && !session.user.twoFactorEnabled) {
        return (
            <div className="flex min-h-screen items-center justify-center p-4">
                <Card className="w-full max-w-md space-y-4 rounded-sm border p-6 text-center sm:mb-30">
                    <h1 className="m-0 text-xl font-semibold">
                        Two-factor authentication is not enabled
                    </h1>
                    <p className="text-muted-foreground text-sm">
                        Enable two-factor authentication in your security
                        settings.
                    </p>
                    <Button
                        render={
                            <Link to="/settings/security">
                                Enable two-factor authentication
                            </Link>
                        }
                        className="bg-accent/80 dark:bg-chart-4 h-9 w-full rounded-md text-sm font-semibold"
                    />
                </Card>
            </div>
        );
    }

    if (session) {
        return <Navigate to="/tasks/inbox" replace />;
    }

    if (hasInvalidChallenge) {
        return (
            <div className="flex min-h-screen items-center justify-center p-4">
                <Card className="w-full max-w-md space-y-4 rounded-sm border p-6 text-center sm:mb-30">
                    <h1 className="m-0 text-xl font-semibold">
                        No sign-in verification is pending
                    </h1>
                    <p className="text-muted-foreground text-sm">
                        Sign in with the correct email and password for an
                        account that has two-factor authentication enabled.
                    </p>
                    <Button
                        render={<Link to="/sign-in">Return to sign in</Link>}
                        className="bg-accent/80 dark:bg-chart-4 h-9 w-full rounded-md text-sm font-semibold"
                    />
                </Card>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen items-center justify-center">
            <Card className="w-full max-w-md space-y-4 rounded-sm p-6 sm:mb-30">
                <h1 className="text-center text-xl font-semibold">
                    Two-factor authentication
                </h1>

                <TwoFactorForm
                    otpAlreadySent={hasValidChallenge}
                    onSuccess={() => {
                        toast.success("Two-factor authentication verified.");
                        navigate("/tasks/inbox", { replace: true });
                    }}
                />
            </Card>
        </div>
    );
}
