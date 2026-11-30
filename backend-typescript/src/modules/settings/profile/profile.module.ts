import type { DB } from "#src/db/index.js";
import { createProfileImageStorage } from "#src/utils/storage/profile-image-storage.js";

import { createProfileControllers } from "./profile.controllers.js";
import { createProfileSettingsRepository } from "./profile.repository.js";
import { createProfileService } from "./profile.service.js";

export function createProfileSettingsModule(db: DB) {
    const repository = createProfileSettingsRepository(db);
    const imageStorage = createProfileImageStorage();
    const service = createProfileService(repository, imageStorage);
    const controllers = createProfileControllers(service);

    return {
        profileRepository: repository,
        profileService: service,
        profileControllers: controllers,
    };
}
