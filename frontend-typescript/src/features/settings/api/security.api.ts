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

export async function getSessions() {
    const { data, error } = await authClient.listSessions();

    if (error) {
        throw new Error(error.message ?? "Unable to fetch sessions.");
    }

    return data;
}

export async function revokeSession(token: string) {
    const { error } = await authClient.revokeSession({ token });

    if (error) {
        throw new Error(error.message ?? "Unable to revoke session.");
    }
}

export async function revokeOtherSessions() {
    const { error } = await authClient.revokeOtherSessions();

    if (error) {
        throw new Error(error.message ?? "Unable to revoke other sessions.");
    }
}

export async function revokeAllSessions() {
    const { error } = await authClient.revokeSessions();

    if (error) {
        throw new Error(error.message ?? "Unable to revoke all sessions.");
    }
}

export async function enableTwoFactor(password: string) {
    const { data, error } = await authClient.twoFactor.enable({
        password,
        method: "otp",
    });

    if (error) {
        throw new Error(
            error.message ?? "Unable to activate two factor authentication.",
        );
    }
    return data;
}

export async function disableTwoFactor(password: string) {
    const { data, error } = await authClient.twoFactor.disable({
        password,
    });

    if (error) {
        throw new Error(
            error.message ?? "Unable to deactivate two factor authentication.",
        );
    }
    return data;
}

export async function sendTwoFactorOtp() {
    const { data, error } = await authClient.twoFactor.sendOtp();

    if (error) {
        throw new Error(
            error.message ?? "Unable to send two factor authentication OTP.",
        );
    }

    return data;
}

export async function verifyTwoFactorOtp(
    code: string,
    trustDevice: boolean = false,
) {
    const { data, error } = await authClient.twoFactor.verifyOtp({
        code,
        trustDevice,
    });

    if (error) {
        throw new Error(
            error.message ?? "Unable to veriry two factor authentication OTP.",
        );
    }

    return data;
}
