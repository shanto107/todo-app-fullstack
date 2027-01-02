import { inject } from "vitest";

process.env.DB_URL = inject("integrationDatabaseUrl");
process.env.NODE_ENV ??= "test";
process.env.PORT ??= "0";
process.env.BETTER_AUTH_URL ??= "http://localhost:0";
process.env.FRONTEND_URLS ??= "http://localhost:3000";
process.env.BETTER_AUTH_SECRET ??=
    "integration-test-secret-at-least-32-characters-long";
process.env.PHONE_OTP_SECRET ??=
    "integration-test-phone-secret-at-least-32-characters-long";
process.env.RESEND_API_KEY ??= "re_test_key";
process.env.EMAIL_FROM ??= "integration-test@example.com";
process.env.AWS_REGION ??= "us-east-1";
process.env.AWS_S3_PROFILE_IMAGES_BUCKET ??= "integration-test-images";
process.env.AWS_CLOUDFRONT_DOMAIN ??= "https://images.example.test";
process.env.AWS_CLOUDFRONT_DISTRIBUTION_ID ??= "integration-test-distribution";
