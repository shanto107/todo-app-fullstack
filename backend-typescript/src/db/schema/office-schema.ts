import { sql } from "drizzle-orm";
import {
    boolean,
    check,
    foreignKey,
    index,
    pgTable,
    primaryKey,
    text,
    timestamp,
    uniqueIndex,
    uuid,
    varchar,
} from "drizzle-orm/pg-core";
import { uuidv7 } from "uuidv7";

import { organization, user } from "./auth-schema.js";

export const officeCategories = pgTable("office_categories", {
    id: uuid("id")
        .primaryKey()
        .$defaultFn(() => uuidv7()),
    code: varchar("code", { length: 50 }).notNull().unique(),
    name: varchar("name", { length: 150 }).notNull(),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { mode: "date", withTimezone: true })
        .notNull()
        .defaultNow(),
    updatedAt: timestamp("updated_at", { mode: "date", withTimezone: true })
        .notNull()
        .defaultNow()
        .$onUpdate(() => new Date()),
});

export type OfficeCategory = typeof officeCategories.$inferSelect;
export type NewOfficeCategory = typeof officeCategories.$inferInsert;

export const officeHierarchyRules = pgTable(
    "office_hierarchy_rules",
    {
        id: uuid("id")
            .primaryKey()
            .$defaultFn(() => uuidv7()),
        parentOfficeCategoryId: uuid("parent_office_category_id")
            .notNull()
            .references(() => officeCategories.id, { onDelete: "restrict" }),
        childOfficeCategoryId: uuid("child_office_category_id")
            .notNull()
            .references(() => officeCategories.id, { onDelete: "restrict" }),
        createdAt: timestamp("created_at", {
            mode: "date",
            withTimezone: true,
        })
            .notNull()
            .defaultNow(),
    },
    (table) => [
        uniqueIndex("office_hierarchy_rules_pair_unique").on(
            table.parentOfficeCategoryId,
            table.childOfficeCategoryId,
        ),
        check(
            "office_hierarchy_rules_no_self_parent",
            sql`${table.parentOfficeCategoryId} <> ${table.childOfficeCategoryId}`,
        ),
    ],
);

export type OfficeHierarchyRule = typeof officeHierarchyRules.$inferSelect;
export type NewOfficeHierarchyRule = typeof officeHierarchyRules.$inferInsert;

export const offices = pgTable(
    "offices",
    {
        id: uuid("id")
            .primaryKey()
            .$defaultFn(() => uuidv7()),
        organizationId: text("organization_id")
            .notNull()
            .references(() => organization.id, { onDelete: "restrict" }),
        parentOfficeId: uuid("parent_office_id"),
        officeCategoryId: uuid("office_category_id")
            .notNull()
            .references(() => officeCategories.id, { onDelete: "restrict" }),
        code: varchar("code", { length: 20 }).notNull().unique(),
        name: varchar("name", { length: 200 }).notNull(),
        isActive: boolean("is_active").notNull().default(true),
        createdAt: timestamp("created_at", {
            mode: "date",
            withTimezone: true,
        })
            .notNull()
            .defaultNow(),
        updatedAt: timestamp("updated_at", {
            mode: "date",
            withTimezone: true,
        })
            .notNull()
            .defaultNow()
            .$onUpdate(() => new Date()),
    },
    (table) => [
        foreignKey({
            name: "offices_parent_office_id_fk",
            columns: [table.parentOfficeId],
            foreignColumns: [table.id],
        }).onDelete("restrict"),
        index("offices_parent_office_id_idx").on(table.parentOfficeId),
        index("offices_office_category_id_idx").on(table.officeCategoryId),
    ],
);

export type Office = typeof offices.$inferSelect;
export type NewOffice = typeof offices.$inferInsert;

export const officeRoles = pgTable("office_roles", {
    id: uuid("id").primaryKey().defaultRandom(),
    name: varchar("name", { length: 50 }).notNull().unique(),
    description: varchar("description", { length: 255 }),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", {
        mode: "date",
        withTimezone: true,
    })
        .notNull()
        .defaultNow(),
    updatedAt: timestamp("updated_at", {
        mode: "date",
        withTimezone: true,
    })
        .notNull()
        .defaultNow()
        .$onUpdate(() => new Date()),
});

export type OfficeRole = typeof officeRoles.$inferSelect;
export type NewOfficeRole = typeof officeRoles.$inferInsert;

export const officeMemberships = pgTable(
    "office_memberships",
    {
        id: uuid("id")
            .primaryKey()
            .$defaultFn(() => uuidv7()),
        officeId: uuid("office_id")
            .notNull()
            .references(() => offices.id, { onDelete: "restrict" }),
        userId: text("user_id")
            .notNull()
            .references(() => user.id, { onDelete: "restrict" }),
        role: uuid("role_id")
            .notNull()
            .references(() => officeRoles.id, {
                onDelete: "restrict",
            }),
        isActive: boolean("is_active").notNull().default(true),
        createdAt: timestamp("created_at", {
            mode: "date",
            withTimezone: true,
        })
            .notNull()
            .defaultNow(),
        updatedAt: timestamp("updated_at", {
            mode: "date",
            withTimezone: true,
        })
            .notNull()
            .defaultNow()
            .$onUpdate(() => new Date()),
    },
    (table) => [
        uniqueIndex("office_memberships_office_user_uidx").on(
            table.officeId,
            table.userId,
        ),
        index("office_memberships_user_id_idx").on(table.userId),
        index("office_memberships_office_id_idx").on(table.officeId),
    ],
);

export type OfficeMembership = typeof officeMemberships.$inferSelect;
export type NewOfficeMembership = typeof officeMemberships.$inferInsert;

export const officePermissions = pgTable("office_permissions", {
    id: uuid("id").defaultRandom().primaryKey(),
    key: varchar("key", { length: 100 }).notNull().unique(),
    description: text("description").notNull(),
    createdAt: timestamp("created_at", {
        mode: "date",
        withTimezone: true,
    })
        .notNull()
        .defaultNow(),
});

export type OfficePermission = typeof officePermissions.$inferSelect;
export type NewOfficePermission = typeof officePermissions.$inferInsert;

export const officeRolePermissions = pgTable(
    "office_role_permissions",
    {
        roleId: uuid("role_id")
            .notNull()
            .references(() => officeRoles.id, { onDelete: "cascade" }),
        permissionId: uuid("permission_id")
            .notNull()
            .references(() => officePermissions.id, { onDelete: "cascade" }),
        createdAt: timestamp("created_at", {
            mode: "date",
            withTimezone: true,
        })
            .notNull()
            .defaultNow(),
    },
    (table) => [
        primaryKey({
            columns: [table.roleId, table.permissionId],
        }),
    ],
);
