import { authClient } from "@/services/auth-client";
import PasswordSection from "../components/security/change-password-card";

export default function SecurityPage() {
    const { data: session } = authClient.useSession();

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-semibold">Account Security</h1>
                <p className="text-muted-foreground">
                    Manage your password and account access.
                </p>
            </div>
            <div className="max-w-2xl space-y-4">
                <PasswordSection
                    passwordUpdatedAt={new Date(session?.user.updatedAt ?? "")}
                />
            </div>
        </div>
    );
}
