import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { createAuthMiddleware } from "better-auth/api";
import { organization } from "better-auth/plugins";
import { eq } from "drizzle-orm";

import config from "#src/config.js";
import { db } from "#src/db/index.js";
import { user } from "#src/db/schema/auth-schema.js";

import {
    sendPasswordResetEmail,
    sendVerificationEmail,
} from "../emails/resend.js";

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
        },
    },

    emailAndPassword: {
        enabled: true,
        requireEmailVerification: true,
        resetPasswordTokenExpiresIn: 60 * 15,
        revokeSessionsOnPasswordReset: true,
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
        organization({
            allowUserToCreateOrganization: false,
        }),
    ],

    database: drizzleAdapter(db, {
        provider: "pg",
    }),

    hooks: {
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
