import { Response } from "express";
import z from "zod";

import { AuthenticatedLocals, TypedRequest } from "#src/types/http.types.js";

import { updateProfileSchema } from "./profile.validation.js";

export type UpdateProfileBody = z.infer<typeof updateProfileSchema>;
export type UpdateProfilePayload = Omit<UpdateProfileBody, "dateOfBirth"> & {
    dateOfBirth?: Date | null;
    mobileNumberVerified?: boolean;
    twoFactorEnabled?: boolean;
};

export type GetProfileRequest = TypedRequest<Record<string, never>>;
export type AuthenticatedProfileResponse = Response<
    unknown,
    AuthenticatedLocals
>;
export type UpdateProfileRequest = TypedRequest<
    Record<string, never>,
    UpdateProfileBody
>;

export type Profile = {
    name: string;
    mobileNumber: string | null;
    designationId: string | null;
    dateOfBirth: Date | null;
    homeAddress: string | null;
    id: string;
    email: string;
    emailVerified: boolean;
    image: string | null;
    employeeId: string | null;
    designation: {
        name: string;
        id: string;
        code: string;
    } | null;
};
