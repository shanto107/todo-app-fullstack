import { relations } from "drizzle-orm";

import {
    account,
    invitation,
    member,
    organization,
    session,
    twoFactor,
    user,
} from "./auth-schema.js";
import { designations } from "./designations.js";
import {
    officeMemberships,
    officePermissions,
    officeRolePermissions,
    officeRoles,
    offices,
} from "./office-schema.js";

export const userRelations = relations(user, ({ many, one }) => ({
    sessions: many(session),
    accounts: many(account),
    members: many(member),
    invitations: many(invitation),
    twoFactors: many(twoFactor),
    designation: one(designations, {
        fields: [user.designationId],
        references: [designations.id],
    }),
    officeMemberships: many(officeMemberships),
}));

export const sessionRelations = relations(session, ({ one }) => ({
    user: one(user, {
        fields: [session.userId],
        references: [user.id],
    }),
}));

export const accountRelations = relations(account, ({ one }) => ({
    user: one(user, {
        fields: [account.userId],
        references: [user.id],
    }),
}));

export const organizationRelations = relations(organization, ({ many }) => ({
    members: many(member),
    invitations: many(invitation),
    offices: many(offices),
}));

export const memberRelations = relations(member, ({ one }) => ({
    organization: one(organization, {
        fields: [member.organizationId],
        references: [organization.id],
    }),
    user: one(user, {
        fields: [member.userId],
        references: [user.id],
    }),
}));

export const invitationRelations = relations(invitation, ({ one }) => ({
    organization: one(organization, {
        fields: [invitation.organizationId],
        references: [organization.id],
    }),
    user: one(user, {
        fields: [invitation.inviterId],
        references: [user.id],
    }),
}));

export const twoFactorRelations = relations(twoFactor, ({ one }) => ({
    user: one(user, {
        fields: [twoFactor.userId],
        references: [user.id],
    }),
}));

export const designationRelations = relations(designations, ({ many }) => ({
    users: many(user),
}));

export const officeRelations = relations(offices, ({ one, many }) => ({
    organization: one(organization, {
        fields: [offices.organizationId],
        references: [organization.id],
    }),
    parentOffice: one(offices, {
        fields: [offices.parentOfficeId],
        references: [offices.id],
        relationName: "officeHierarchy",
    }),
    childOffices: many(offices, {
        relationName: "officeHierarchy",
    }),
    memberships: many(officeMemberships),
}));

export const officeMembershipRelations = relations(
    officeMemberships,
    ({ one }) => ({
        office: one(offices, {
            fields: [officeMemberships.officeId],
            references: [offices.id],
        }),
        user: one(user, {
            fields: [officeMemberships.userId],
            references: [user.id],
        }),
    }),
);

export const officeRoleRelations = relations(officeRoles, ({ many }) => ({
    memberships: many(officeMemberships),
    rolePermissions: many(officeRolePermissions),
}));

export const officePermissionRelations = relations(
    officePermissions,
    ({ many }) => ({
        rolePermissions: many(officeRolePermissions),
    }),
);

export const officeRolePermissionRelations = relations(
    officeRolePermissions,
    ({ one }) => ({
        role: one(officeRoles, {
            fields: [officeRolePermissions.roleId],
            references: [officeRoles.id],
        }),

        permission: one(officePermissions, {
            fields: [officeRolePermissions.permissionId],
            references: [officePermissions.id],
        }),
    }),
);
