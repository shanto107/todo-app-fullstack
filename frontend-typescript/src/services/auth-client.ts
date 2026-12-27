import {
    adminClient,
    inferAdditionalFields,
    twoFactorClient,
} from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

import {
    adminAccessControl,
    organizationAdminRole,
    regularUserRole,
} from "@/lib/better-auth/admin-access";

export const authClient = createAuthClient({
    fetchOptions: {
        credentials: "include",
    },
    plugins: [
        adminClient({
            ac: adminAccessControl,
            roles: {
                organization_admin: organizationAdminRole,
                user: regularUserRole,
            },
        }),
        inferAdditionalFields({
            user: {
                employeeId: { type: "string" },
                mobileNumber: { type: "string" },
                mobileNumberVerified: { type: "boolean" },
                designationId: { type: "string" },
                dateOfBirth: { type: "date" },
                homeAddress: { type: "string" },
                passwordUpdatedAt: { type: "date" },
                twoFactorEnabled: { type: "boolean" },
            },
        }),
        twoFactorClient({
            onTwoFactorRedirect({ twoFactorMethods }) {
                if (twoFactorMethods?.includes("otp")) {
                    window.location.assign("/two-factor");
                }
            },
        }),
    ],
});
