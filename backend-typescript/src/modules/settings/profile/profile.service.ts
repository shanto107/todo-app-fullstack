import { fileTypeFromBuffer } from "file-type";

import { BadRequestError, NotFoundError } from "#src/utils/errors/app-error.js";
import {
    type ProfileImageContentType,
    ProfileImageStorage,
} from "#src/utils/storage/profile-image-storage.js";

import { handleProfileUpdateError } from "./profile.errors.js";
import {
    buildProfileUpdatePayload,
    validateDesignation,
} from "./profile.helpers.js";
import type { ProfileSettingsRepository } from "./profile.repository.js";
import type { UpdateProfileBody } from "./profile.types.js";

export function createProfileService(
    repository: ProfileSettingsRepository,
    imageStorage: ProfileImageStorage,
) {
    async function getProfile(userId: string) {
        const profile = await repository.getProfile(userId);

        if (!profile) {
            throw new NotFoundError("Profile not found!");
        }

        return profile;
    }

    async function updateProfileSettings(
        userId: string,
        payload: UpdateProfileBody,
    ) {
        // handle invalid designation
        await validateDesignation(
            payload.designationId,
            repository.getDesignations,
        );
        // transform the date string to Date object in payload
        const currentProfile = await getProfile(userId);

        const repositoryPayload = buildProfileUpdatePayload(
            currentProfile,
            payload,
        );
        // update the user
        let updatedUser;
        try {
            updatedUser = await repository.updateProfileSettings(
                userId,
                repositoryPayload,
            );
        } catch (error) {
            // handle duplicate phoneNumber error
            handleProfileUpdateError(error);
        }
        // handle invalid userId error
        if (!updatedUser) {
            throw new NotFoundError("Profile not found!");
        }

        return getProfile(userId);
    }

    async function uploadProfileImage(userId: string, buffer: Buffer) {
        const detectedImageFileType = await fileTypeFromBuffer(buffer);
        const allowedImageFileTypes = ["image/jpeg", "image/png", "image/webp"];

        if (
            !detectedImageFileType ||
            !allowedImageFileTypes.includes(detectedImageFileType.mime)
        ) {
            throw new BadRequestError("Invalid image file");
        }

        const { imageUrl } = await imageStorage.uploadProfileImage(
            userId,
            buffer,
            detectedImageFileType.mime as ProfileImageContentType,
        );

        const updatedUser = await repository.updateProfileImage(
            userId,
            imageUrl,
        );

        if (!updatedUser.length) {
            throw new NotFoundError("Profile not found!");
        }

        return getProfile(userId);
    }

    async function resetProfileImage(userId: string) {
        const employeeId = await repository.getEmployeeId(userId);
        if (!employeeId) {
            throw new NotFoundError("Profile not found!");
        }

        const defaultImageUrl =
            `https://dpdc.org.bd/site/nocs/showPhoto/` +
            encodeURIComponent(employeeId);

        const updatedUser = await repository.updateProfileImage(
            userId,
            defaultImageUrl,
        );

        if (!updatedUser.length) {
            throw new NotFoundError("Profile not found!");
        }

        return getProfile(userId);
    }

    async function getDesignations() {
        return repository.getDesignations();
    }

    return {
        getProfile,
        updateProfileSettings,
        getDesignations,
        uploadProfileImage,
        resetProfileImage,
    };
}

export type ProfileService = ReturnType<typeof createProfileService>;
