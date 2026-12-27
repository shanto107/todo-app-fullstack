export const OFFICE_PERMISSIONS = {
    OFFICE_VIEW: "office.view",
    OFFICE_MEMBERS_VIEW: "office.members.view",

    TICKET_MANAGE: "ticket.manage",
    TICKET_ASSIGN: "ticket.assign",
    TICKET_REASSIGN: "ticket.reassign",
    TICKET_DEADLINE_CHANGE: "ticket.deadline.change",
    TICKET_CANCEL: "ticket.cancel",

    TICKET_PROGRESS_UPDATE: "ticket.progress.update",
    TICKET_DESCRIPTION_UPDATE: "ticket.description.update",
    TICKET_ATTACHMENT_ADD: "ticket.attachment.add",
    TICKET_COMMENT_ADD: "ticket.comment.add",
    TICKET_CLOSE: "ticket.close",

    OFFICE_MODERATOR_ASSIGN: "office.moderator.assign",
    OFFICE_MEMBER_INVITE: "office.member.invite",
    OFFICE_MEMBER_BAN: "office.member.ban",
} as const;

export type OfficePermission =
    (typeof OFFICE_PERMISSIONS)[keyof typeof OFFICE_PERMISSIONS];
