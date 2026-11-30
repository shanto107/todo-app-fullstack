import multer from "multer";

import { BadRequestError } from "#src/utils/errors/app-error.js";

export const profileImageUploadMiddleware = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024, // 5 MB
        files: 1,
    },
    fileFilter: (_req, file, callback) => {
        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
        if (!allowedTypes.includes(file.mimetype)) {
            callback(
                new BadRequestError(
                    "Only JPEG, PNG, and WebP images are allowed.",
                ),
            );
            return;
        }

        callback(null, true);
    },
});
