import config from "#src/config.js";
import type { DB } from "#src/db/index.js";
import { createMockSmsProvider } from "#src/utils/sms/mock-sms-provider.js";

import { createPhoneNumberVerificationControllers } from "./phone-verification.controllers.js";
import { createPhoneVerificationRepository } from "./phone-verification.repository.js";
import { createPhoneVerificationService } from "./phone-verification.service.js";

export function createPhoneVerificationModule(db: DB) {
    const repository = createPhoneVerificationRepository(db);
    const smsProvider = createMockSmsProvider();
    const service = createPhoneVerificationService(
        repository,
        smsProvider,
        config.auth.phoneOtpSecret,
    );
    const controllers = createPhoneNumberVerificationControllers(service);

    return {
        phoneVerificationRepository: repository,
        phoneVerificationService: service,
        phoneVerificationControllers: controllers,
    };
}
