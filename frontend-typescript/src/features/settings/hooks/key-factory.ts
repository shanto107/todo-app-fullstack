export const profileQueryKeys = {
    all: ["settings", "profile"] as const,
    me: () => [...profileQueryKeys.all, "me"] as const,
    designations: () => [...profileQueryKeys.all, "designations"] as const,
};

export const sessionQueryKeys = {
    all: ["settings", "security", "sessions"] as const,
    list: () => [...sessionQueryKeys.all, "list"] as const,
};

export const phoneVerificationQueryKeys = {
    all: ["phone-verification"] as const,
    status: () => [...phoneVerificationQueryKeys.all, "status"] as const,
};