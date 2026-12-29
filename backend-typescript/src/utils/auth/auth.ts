import { APIError, betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { createAuthMiddleware, getSessionFromCtx } from "better-auth/api";
import {
    admin,
    organization,
    twoFactor,
    type UserWithTwoFactor,
} from "better-auth/plugins";
import { eq } from "drizzle-orm";

import config from "#src/config.js";
import { db } from "#src/db/index.js";
import { user } from "#src/db/schema/auth-schema.js";
import {
    adminAccessControl,
    organizationAdminRole,
    regularUserRole,
} from "#src/modules/authorization/better-auth-admin-access.js";

import { smsProvider } from "../sms/mock-sms-provider.js";

type TwoFactorUser = UserWithTwoFactor &
    Pick<typeof user.$inferSelect, "mobileNumber" | "mobileNumberVerified">;

export const auth = betterAuth({
    appName: "DPDC Ticketing App",

    user: {
        additionalFields: {
            employeeId: {
                type: "string",
                required: true,
                input: true,
            },
            mobileNumber: {
                type: "string",
                required: true,
                input: true,
            },
            mobileNumberVerified: {
                type: "boolean",
                required: false,
                input: false,
            },
            designationId: {
                type: "string",
                required: false,
                input: false,
            },
            dateOfBirth: {
                type: "date",
                required: false,
                input: false,
            },
            homeAddress: {
                type: "string",
                required: false,
                input: false,
            },
            passwordUpdatedAt: {
                type: "date",
                required: false,
                input: false,
            },
            twoFactorEnabled: {
                type: "boolean",
                input: false,
            },
        },
    },

    emailAndPassword: {
        enabled: true,
        requireEmailVerification: true,
        resetPasswordTokenExpiresIn: 60 * 15,
        revokeSessionsOnPasswordReset: true,
        customSyntheticUser: ({ coreFields, additionalFields, id }) => ({
            ...coreFields,
            role: "user",
            banned: false,
            banReason: null,
            banExpires: null,
            ...additionalFields,
            id,
        }),
        onExistingUserSignUp: ({ user }, request) => {
            const requestUrl = request ? new URL(request.url) : null;
            const signupAttempt = {
                event: "auth.existing_user_signup_attempt",
                timestamp: new Date().toISOString(),
                existingUser: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    emailVerified: user.emailVerified,
                },
                request: request
                    ? {
                          method: request.method,
                          path: requestUrl?.pathname,
                          origin: request.headers.get("origin"),
                          referer: request.headers.get("referer"),
                          userAgent: request.headers.get("user-agent"),
                          forwardedFor: request.headers.get("x-forwarded-for"),
                      }
                    : null,
            };
            console.info("[AUTH AUDIT]", signupAttempt);
            return Promise.resolve();
        },
        sendResetPassword: async ({ user, url }) => {
            const { sendPasswordResetEmail } =
                await import("../emails/resend.js");

            await sendPasswordResetEmail({
                to: user.email,
                name: user.name,
                url,
            });
        },
    },

    emailVerification: {
        autoSignInAfterVerification: true,
        sendOnSignUp: true,
        sendOnSignIn: true,
        expiresIn: 60 * 15, // 15 minutes

        sendVerificationEmail: async ({ user, url }) => {
            const { sendVerificationEmail } =
                await import("../emails/resend.js");

            await sendVerificationEmail({
                to: user.email,
                name: user.name,
                url,
            });
        },
    },

    session: {
        cookieCache: {
            enabled: true,
            maxAge: 60,
        },
    },

    plugins: [
        admin({
            ac: adminAccessControl,
            roles: {
                organization_admin: organizationAdminRole,
                user: regularUserRole,
            },
            defaultRole: "user",
            adminRoles: ["organization_admin"],
            impersonationSessionDuration: 10 * 60,
        }),
        organization({
            allowUserToCreateOrganization: false,
        }),
        twoFactor({
            issuer: "DPDC Ticketing App",
            otpOptions: {
                async sendOTP({ user: twoFactorUser, otp }) {
                    const authUser = twoFactorUser as TwoFactorUser;
                    if (
                        !authUser.mobileNumber ||
                        authUser.mobileNumberVerified !== true
                    ) {
                        throw new Error(
                            "A verified mobile number is required for two-factor authentication.",
                        );
                    }

                    await smsProvider.sendSms({
                        to: authUser.mobileNumber,
                        message:
                            `Your DPDC Ticketing App two factor authentication code is ${otp}. ` +
                            "Do not share this code with anyone.",
                    });
                },
            },
        }),
    ],

    database: drizzleAdapter(db, {
        provider: "pg",
    }),

    hooks: {
        before: createAuthMiddleware(async (ctx) => {
            const session = await getSessionFromCtx(ctx);
            if (!session) {
                throw new APIError("UNAUTHORIZED", {
                    message: "Please sign in first.",
                });
            }

            switch (ctx.path) {
                case "/admin/set-role": {
                    const body: unknown = ctx.body;
                    const targetUserId =
                        typeof body === "object" &&
                        body !== null &&
                        "userId" in body
                            ? body.userId
                            : undefined;

                    if (targetUserId === session.user.id) {
                        throw new APIError("FORBIDDEN", {
                            message: "You cannot change your own global role.",
                        });
                    }
                    return;
                }

                case "/two-factor/enable": {
                    const body: unknown = ctx.body;
                    const method =
                        typeof body === "object" &&
                        body !== null &&
                        "method" in body
                            ? body.method
                            : undefined;

                    if (method !== "otp") return;

                    const [currentUser] = await db
                        .select({
                            mobileNumberVerified: user.mobileNumberVerified,
                        })
                        .from(user)
                        .where(eq(user.id, session.user.id))
                        .limit(1);

                    if (currentUser?.mobileNumberVerified !== true) {
                        throw new APIError("FORBIDDEN", {
                            message:
                                "Verify your mobile number before enabling SMS-based two-factor authentication.",
                        });
                    }
                    return;
                }

                default:
                    return;
            }
        }),
        after: createAuthMiddleware(async (ctx) => {
            if (
                ctx.path === "/change-password" ||
                ctx.path === "/reset-password"
            ) {
                const session = ctx.context.session;
                if (session?.user) {
                    await db
                        .update(user)
                        .set({
                            passwordUpdatedAt: new Date(),
                        })
                        .where(eq(user.id, session.user.id));
                }
            }
        }),
    },

    databaseHooks: {
        user: {
            update: {
                before: (updatedUser, context) => {
                    const phoneWasIncluded = Object.hasOwn(
                        updatedUser,
                        "mobileNumber",
                    );
                    const currentMobileNumber: unknown =
                        context?.context.session?.user.mobileNumber;

                    if (
                        !phoneWasIncluded ||
                        updatedUser.mobileNumber === currentMobileNumber
                    ) {
                        return Promise.resolve(undefined);
                    }

                    return Promise.resolve({
                        data: {
                            ...updatedUser,
                            mobileNumberVerified: false,
                            twoFactorEnabled: false,
                        },
                    });
                },
            },
            create: {
                before: (user) => {
                    if (user.image) {
                        return Promise.resolve({ data: user });
                    }

                    const employeeId = user.employeeId;

                    if (
                        typeof employeeId !== "string" ||
                        employeeId.length === 0
                    ) {
                        return Promise.resolve({ data: user });
                    }

                    return Promise.resolve({
                        data: {
                            ...user,
                            image: `https://dpdc.org.bd/site/nocs/showPhoto/${encodeURIComponent(employeeId)}`,
                        },
                    });
                },
            },
        },
    },

    baseURL: config.auth.url,
    secret: config.auth.secret,
    trustedOrigins: config.auth.frontendUrls,
});

export type AuthSession = typeof auth.$Infer.Session;
export type AuthUser = typeof auth.$Infer.Session.user;
