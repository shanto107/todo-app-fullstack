import { loadEnvFile } from "node:process";

import { inArray, isNotNull, notInArray, or } from "drizzle-orm";

import { OFFICE_PERMISSIONS } from "../../modules/authorization/office-permissions.js";
import { OFFICE_ROLE_PERMISSIONS } from "../../modules/authorization/office-role-permissions.js";
import { connection, db } from "../index.js";
import { user } from "../schema/auth-schema.js";
import { designations } from "../schema/designations.js";
import {
    officeMemberships,
    officePermissions,
    officeRolePermissions,
    officeRoles,
} from "../schema/office-schema.js";
import { tasks } from "../schema/tasks.js";

loadEnvFile(".env");

const officeRoleNames = Object.keys(OFFICE_ROLE_PERMISSIONS).map((key) =>
    key === "hod" ? "HOD" : key,
);
const officePermissionKeys = Object.values(OFFICE_PERMISSIONS);

async function clearMockTasks() {
    console.log("Removing mock tasks...");
    const result = await db.delete(tasks).returning({ id: tasks.id });
    console.log(`✅ Removed ${result.length} mock tasks.`);
}

async function clearOfficeAuthorization() {
    console.log("Removing seeded office permission grants and permissions...");

    await db.transaction(async (tx) => {
        const permissions = await tx
            .select({ id: officePermissions.id })
            .from(officePermissions)
            .where(inArray(officePermissions.key, officePermissionKeys));
        const roles = await tx
            .select({ id: officeRoles.id })
            .from(officeRoles)
            .where(inArray(officeRoles.name, officeRoleNames));

        const permissionIds = permissions.map(({ id }) => id);
        const roleIds = roles.map(({ id }) => id);

        if (permissionIds.length > 0 && roleIds.length > 0) {
            await tx
                .delete(officeRolePermissions)
                .where(
                    or(
                        inArray(officeRolePermissions.permissionId, permissionIds),
                        inArray(officeRolePermissions.roleId, roleIds),
                    ),
                );
        } else if (permissionIds.length > 0) {
            await tx
                .delete(officeRolePermissions)
                .where(inArray(officeRolePermissions.permissionId, permissionIds));
        } else if (roleIds.length > 0) {
            await tx
                .delete(officeRolePermissions)
                .where(inArray(officeRolePermissions.roleId, roleIds));
        }

        if (roleIds.length > 0) {
            const assignedRoles = await tx
                .select({ roleId: officeMemberships.role })
                .from(officeMemberships)
                .where(inArray(officeMemberships.role, roleIds));
            const assignedRoleIds = new Set(
                assignedRoles.map(({ roleId }) => roleId),
            );
            const unusedRoleIds = roleIds.filter((id) => !assignedRoleIds.has(id));

            if (unusedRoleIds.length > 0) {
                await tx
                    .delete(officeRoles)
                    .where(inArray(officeRoles.id, unusedRoleIds));
            }
        }

        if (officePermissionKeys.length > 0) {
            const deletedPermissions = await tx
                .delete(officePermissions)
                .where(inArray(officePermissions.key, officePermissionKeys))
                .returning({ id: officePermissions.id });
            console.log(`✅ Removed ${deletedPermissions.length} office permissions.`);
        }

        console.log(
            `✅ Removed grants for seeded roles; retained any of those roles still assigned to office members.`,
        );
    });
}

async function clearDesignations() {
    console.log("Removing designations...");
    const referencedDesignations = await db
        .selectDistinct({ id: user.designationId })
        .from(user)
        .where(isNotNull(user.designationId));
    const referencedIds = referencedDesignations.flatMap(({ id }) =>
        id === null ? [] : [id],
    );

    const result = referencedIds.length
        ? await db
              .delete(designations)
              .where(notInArray(designations.id, referencedIds))
              .returning({ id: designations.id })
        : await db.delete(designations).returning({ id: designations.id });

    console.log(
        `✅ Removed ${result.length} unreferenced designations; retained ${referencedIds.length} referenced designations.`,
    );
}

async function main() {
    if (process.env.NODE_ENV === "production") {
        throw new Error("Clearing mock data is disabled in production.");
    }

    try {
        await clearMockTasks();
        await clearOfficeAuthorization();
        await clearDesignations();
    } finally {
        await connection.end();
    }
}

main().catch((error: unknown) => {
    console.error("🚫 Failed to clear mock data:");
    console.error(error);
    process.exitCode = 1;
});
