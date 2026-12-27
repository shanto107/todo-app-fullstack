import { loadEnvFile } from "node:process";

import { inArray, sql } from "drizzle-orm";

import {
    OFFICE_PERMISSIONS,
    type OfficePermission,
} from "../../modules/authorization/office-permissions.js";
import { OFFICE_ROLE_PERMISSIONS } from "../../modules/authorization/office-role-permissions.js";
import {
    taskPriorityValues,
    taskStatusValues,
} from "../../modules/tasks/tasks.validation.js";
import { connection, db } from "../index.js";
import { designations } from "../schema/designations.js";
import {
    officePermissions,
    officeRolePermissions,
    officeRoles,
} from "../schema/office-schema.js";
import { tasks } from "../schema/tasks.js";
import { designationSeeds } from "./designations.js";
import { MOCK_TASK_MARKER, mockTasks } from "./tasks.js";

loadEnvFile(".env");

const permissionDescriptions: Record<OfficePermission, string> = {
    [OFFICE_PERMISSIONS.OFFICE_VIEW]: "View office details.",
    [OFFICE_PERMISSIONS.OFFICE_MEMBERS_VIEW]: "View office members.",
    [OFFICE_PERMISSIONS.TICKET_MANAGE]: "Manage tickets in the office.",
    [OFFICE_PERMISSIONS.TICKET_ASSIGN]: "Assign tickets to office members.",
    [OFFICE_PERMISSIONS.TICKET_REASSIGN]: "Reassign tickets to other members.",
    [OFFICE_PERMISSIONS.TICKET_DEADLINE_CHANGE]: "Change ticket deadlines.",
    [OFFICE_PERMISSIONS.TICKET_CANCEL]: "Cancel tickets.",
    [OFFICE_PERMISSIONS.TICKET_PROGRESS_UPDATE]: "Update ticket progress.",
    [OFFICE_PERMISSIONS.TICKET_DESCRIPTION_UPDATE]:
        "Update ticket descriptions.",
    [OFFICE_PERMISSIONS.TICKET_ATTACHMENT_ADD]: "Add attachments to tickets.",
    [OFFICE_PERMISSIONS.TICKET_COMMENT_ADD]: "Add comments to tickets.",
    [OFFICE_PERMISSIONS.TICKET_CLOSE]: "Close tickets.",
    [OFFICE_PERMISSIONS.OFFICE_MODERATOR_ASSIGN]:
        "Assign moderators to the office.",
    [OFFICE_PERMISSIONS.OFFICE_MEMBER_INVITE]: "Invite members to the office.",
    [OFFICE_PERMISSIONS.OFFICE_MEMBER_BAN]: "Remove or ban office members.",
};

const officeRoleSeeds = [
    {
        key: "hod",
        name: "HOD",
        description: "Head of the department with full office permissions.",
    },
    {
        key: "moderator",
        name: "moderator",
        description:
            "Office moderator with ticket and member oversight permissions.",
    },
    {
        key: "member",
        name: "member",
        description:
            "Office member with standard ticket participation permissions.",
    },
] as const;

async function seedDesignations() {
    console.log("🚀 Seeding designations...");

    const result = await db
        .insert(designations)
        .values([...designationSeeds])
        .onConflictDoNothing({
            target: designations.code,
        })
        .returning({ id: designations.id });

    console.log(`✅ Created ${result.length} designations.`);
}

async function seedOfficeAuthorization() {
    console.log("🚀 Seeding office permissions, roles, and grants...");

    await db.transaction(async (tx) => {
        const permissionRows = (
            Object.values(OFFICE_PERMISSIONS) as OfficePermission[]
        ).map((key) => ({
            key,
            description: permissionDescriptions[key],
        }));

        const insertedPermissions = await tx
            .insert(officePermissions)
            .values(permissionRows)
            .onConflictDoUpdate({
                target: officePermissions.key,
                set: { description: sql`excluded.description` },
            })
            .returning({
                id: officePermissions.id,
                key: officePermissions.key,
            });

        const insertedRoles = await tx
            .insert(officeRoles)
            .values(
                officeRoleSeeds.map(({ name, description }) => ({
                    name,
                    description,
                })),
            )
            .onConflictDoUpdate({
                target: officeRoles.name,
                set: { description: sql`excluded.description` },
            })
            .returning({ id: officeRoles.id, name: officeRoles.name });

        const permissionsByKey = new Map(
            insertedPermissions.map((permission) => [
                permission.key,
                permission.id,
            ]),
        );
        const rolesByName = new Map(
            insertedRoles.map((role) => [role.name, role.id]),
        );

        const roleIds = insertedRoles.map((role) => role.id);
        if (roleIds.length > 0) {
            await tx
                .delete(officeRolePermissions)
                .where(inArray(officeRolePermissions.roleId, roleIds));
        }

        const rolePermissionRows = officeRoleSeeds.flatMap(({ key, name }) => {
            const roleId = rolesByName.get(name);
            if (!roleId) return [];

            return OFFICE_ROLE_PERMISSIONS[key].flatMap((permissionKey) => {
                const permissionId = permissionsByKey.get(permissionKey);
                return permissionId ? [{ roleId, permissionId }] : [];
            });
        });

        if (rolePermissionRows.length > 0) {
            await tx.insert(officeRolePermissions).values(rolePermissionRows);
        }

        console.log(
            `✅ Seeded ${insertedPermissions.length} permissions, ${insertedRoles.length} roles, and ${rolePermissionRows.length} role-permission grants.`,
        );
    });
}

async function seedMockTasks() {
    console.log(`🚀 Seeding ${mockTasks.length} mock tasks...`);

    const now = new Date();
    const entries = mockTasks.map((task, index) => {
        const createdAt = new Date(now);
        createdAt.setDate(now.getDate() - index);

        const deadline = new Date(now);
        deadline.setDate(now.getDate() + (index % 20) - 7);

        return {
            title: `${MOCK_TASK_MARKER} ${task.title}`,
            status: taskStatusValues[index % taskStatusValues.length],
            priority: taskPriorityValues[index % 4],
            createdAt,
            updatedAt: createdAt,
            deadline,
            deletedAt: index % 10 === 0 ? new Date() : null,
        };
    });

    const result = await db
        .insert(tasks)
        .values(entries)
        .returning({ id: tasks.id });
    console.log(`✅ Created ${result.length} mock tasks successfully.`);
}

async function main() {
    if (process.env.NODE_ENV === "production") {
        throw new Error("Database seeding is disabled in production.");
    }

    try {
        await seedDesignations();
        await seedOfficeAuthorization();
        await seedMockTasks();
    } finally {
        await connection.end();
    }
}

main().catch((error: unknown) => {
    console.error("🚫 Failed to seed database data!");
    console.error(error);
    process.exitCode = 1;
});
