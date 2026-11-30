import { Router } from "express";

import { validationHandler } from "#src/middlewares/validation-handler.js";

import type { ProfileControllers } from "./profile.controllers.js";
import { profileImageUploadMiddleware } from "./profile.middlewares.js";
import { updateProfileSchema } from "./profile.validation.js";

export function createProfileRouter(controllers: ProfileControllers) {
    const router = Router();

    router.get("/designations", controllers.getDesignationsHandler);

    router.get("/me", controllers.getProfileHandler);

    router.patch(
        "/me",
        validationHandler({ body: updateProfileSchema }),
        controllers.updateProfileSettingsHandler,
    );

    router.post(
        "/me/image",
        profileImageUploadMiddleware.single("image"),
        controllers.uploadProfileImageHandler,
    );

    router.delete("/me/image", controllers.resetProfileImageHandler);

    return router;
}
