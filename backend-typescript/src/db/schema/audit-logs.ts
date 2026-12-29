import {
    index,
    jsonb,
    pgTable,
    text,
    timestamp,
    uuid,
    varchar,
} from "drizzle-orm/pg-core";

export const auditLogs = pgTable(
    "audit_logs",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        actorUserId: text("actor_user_id").notNull(),
        targetType: varchar("target_type", { length: 50 }).notNull(),
        targetId: text("target_id").notNull(),
        action: varchar("action", { length: 100 }).notNull(),
        oldValue: jsonb("old_value"),
        newValue: jsonb("new_value"),
        metadata: jsonb("metadata")
            .$type<Record<string, unknown>>()
            .notNull()
            .default({}),
        ipAddress: text("ip_address"),
        userAgent: text("user_agent"),
        createdAt: timestamp("created_at", {
            withTimezone: true,
        })
            .defaultNow()
            .notNull(),
    },
    (table) => [
        index("audit_logs_actor_idx").on(table.actorUserId),
        index("audit_logs_target_idx").on(table.targetType, table.targetId),
        index("audit_logs_action_idx").on(table.action),
        index("audit_logs_created_at_idx").on(table.createdAt),
    ],
);
