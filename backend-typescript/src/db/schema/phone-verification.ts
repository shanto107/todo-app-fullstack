import {
    index,
    integer,
    pgTable,
    text,
    timestamp,
    uuid,
    varchar,
} from "drizzle-orm/pg-core";

import { user } from "./auth-schema.js";

export const phoneVerification = pgTable(
    "phone_verification",
    {
        id: uuid("id").defaultRandom().primaryKey(),
        userId: text("user_id")
            .notNull()
            .references(() => user.id, { onDelete: "cascade" }),
        mobileNumber: varchar("mobile_number", { length: 14 }).notNull(),
        codeHash: text("code_hash").notNull(),
        attempts: integer("attempts").notNull().default(0),
        createdAt: timestamp("created_at", { withTimezone: true })
            .defaultNow()
            .notNull(),
        expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
        consumedAt: timestamp("consumed_at", { withTimezone: true }),
    },
    (table) => [
        index("phone_verification_user_id_idx").on(table.userId),
        index("phone_verification_expires_at_idx").on(table.expiresAt),
    ],
);
