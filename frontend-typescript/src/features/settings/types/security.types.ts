import { authClient } from "@/services/auth-client";

export type UserSession = NonNullable<
    Awaited<ReturnType<typeof authClient.listSessions>>["data"]
>[number];

