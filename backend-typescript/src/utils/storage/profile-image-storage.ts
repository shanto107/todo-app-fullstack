import { randomUUID } from "node:crypto";

import { PutObjectCommand } from "@aws-sdk/client-s3";

import config from "#src/config.js";

import { s3Client } from "./s3-client.js";

export const profileImageBucket = config.aws.s3Bucket.profileImage;
export const cloudFrontDomain = config.aws.cloudfront.profileImage.domain;

export type ProfileImageContentType = "image/jpeg" | "image/png" | "image/webp";

const extensionByContentType: Record<ProfileImageContentType, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
};

export function getProfileImageUrl(key: string): string {
    return `https://${cloudFrontDomain}/${key}`;
}

export function createProfileImageStorage() {
    async function uploadProfileImage(
        userId: string,
        buffer: Buffer,
        contentType: ProfileImageContentType,
    ) {
        const key = `profile-images/${userId}/${randomUUID()}.${extensionByContentType[contentType]}`;
        await s3Client.send(
            new PutObjectCommand({
                Bucket: profileImageBucket,
                Key: key,
                Body: buffer,
                ContentType: contentType,
                CacheControl: "public, max-age=31536000, immutable",
            }),
        );
        return { key, imageUrl: getProfileImageUrl(key) };
    }

    return {
        uploadProfileImage,
    };
}

export type ProfileImageStorage = ReturnType<typeof createProfileImageStorage>;
