import { authClient } from "@/services/auth-client";
import ChangePasswordCard from "../components/security/change-password-card";

export default function SecurityPage() {
    const { data: session } = authClient.useSession();
    const passwordUpdatedAt = session?.user.passwordUpdatedAt ?? null;
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-semibold">Account Security</h1>
            </div>
            <div className="max-w-2xl space-y-4">
                <ChangePasswordCard passwordUpdatedAt={passwordUpdatedAt} />
            </div>
        </div>
    );
}
