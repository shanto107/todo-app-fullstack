import { authClient } from "@/services/auth-client";

type ChangePasswordInput = {
    currentPassword: string;
    newPassword: string;
};

export async function changePassword({
    currentPassword,
    newPassword,
}: ChangePasswordInput) {
    const { data, error } = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
    });

    if (error) {
        throw new Error(error.message ?? "Unable to change password.");
    }

    return data;
}
