import { createAccessControl } from "better-auth/plugins";
import { defaultStatements } from "better-auth/plugins/admin/access";

export const adminAccessControl = createAccessControl(defaultStatements);

export const organizationAdminRole = adminAccessControl.newRole({
    user: [
        "create",
        "list",
        "get",
        "update",
        "set-role",
        "ban",
        "impersonate",
        "set-password",
        "set-email",
    ],
    session: [
        "list",
        "revoke",
        "delete",
    ],
});

export const regularUserRole = adminAccessControl.newRole({});
