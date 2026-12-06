import { Router } from "express";

import { validationHandler } from "#src/middlewares/validation-handler.js";

import type { PhoneVerificationControllers } from "./phone-verification.controllers.js";
import { sendOtpSchema, verifyOtpSchema } from "./phone-verification.schema.js";

export function createPhoneVerificationRouter(
    controllers: PhoneVerificationControllers,
) {
    const router = Router();

    router.get("/phone/status", controllers.getPhoneStatusHandler);

    router.post(
        "/phone/send-otp",
        validationHandler({ body: sendOtpSchema }),
        controllers.sendOtpHandler,
    );

    router.post(
        "/phone/verify-otp",
        validationHandler({ body: verifyOtpSchema }),
        controllers.verifyOtpHandler,
    );

    return router;
}
