import { asc, eq } from "drizzle-orm";

import type { DB } from "#src/db/index.js";
import { user } from "#src/db/schema/auth-schema.js";
import { designations } from "#src/db/schema/designations.js";

import type { UpdateProfilePayload } from "./profile.types.js";

export function createProfileSettingsRepository(db: DB) {
    async function getProfile(userId: string) {
        const profile = await db.query.user.findFirst({
            where: eq(user.id, userId),
            columns: {
                id: true,
                name: true,
                email: true,
                emailVerified: true,
                image: true,
                employeeId: true,
                mobileNumber: true,
                designationId: true,
                dateOfBirth: true,
                homeAddress: true,
            },
            with: {
                designation: {
                    columns: {
                        id: true,
                        name: true,
                        code: true,
                    },
                },
            },
        });

        return profile ?? null;
    }

    async function updateProfileSettings(
        userId: string,
        payload: UpdateProfilePayload,
    ) {
        return db
            .update(user)
            .set(payload)
            .where(eq(user.id, userId))
            .returning({ id: user.id });
    }

    async function getDesignations() {
        return db
            .select({
                id: designations.id,
                name: designations.name,
                code: designations.code,
            })
            .from(designations)
            .orderBy(asc(designations.name));
    }

    async function getEmployeeId(userId: string) {
        const result = await db.query.user.findFirst({
            where: eq(user.id, userId),
            columns: {
                employeeId: true,
            },
        });

        return result?.employeeId;
    }

    async function updateProfileImage(userId: string, image: string) {
        return db
            .update(user)
            .set({ image })
            .where(eq(user.id, userId))
            .returning({ id: user.id });
    }

    return {
        getProfile,
        updateProfileSettings,
        getDesignations,
        getEmployeeId,
        updateProfileImage,
    };
}

export type ProfileSettingsRepository = ReturnType<
    typeof createProfileSettingsRepository
>;
