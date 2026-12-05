process.loadEnvFile();

import { MigrationConfig } from "drizzle-orm/migrator";

import loadEnvVariable from "./utils/helper-functions/load-env-variables.js";

type APIConfig = {
    port: number;
    platform: string;
};

type DBConfig = {
    url: string;
    migrationConfig: MigrationConfig;
};

type AuthConfig = {
    url: string;
    frontendUrls: string[];
    secret: string;
    phoneOtpSecret: string;
};

type EmailConfig = {
    apiKey: string;
    from: string;
};

type AWSConfig = {
    region: string;
    s3Bucket: {
        profileImage: string;
    };
    cloudfront: {
        profileImage: {
            distributionId: string;
            domain: string;
        };
    };
};

type Config = {
    api: APIConfig;
    db: DBConfig;
    auth: AuthConfig;
    email: EmailConfig;
    aws: AWSConfig;
};

const config: Config = {
    api: {
        port: +loadEnvVariable("PORT"),
        platform: loadEnvVariable("NODE_ENV"),
    },
    db: {
        url: loadEnvVariable("DB_URL"),
        migrationConfig: {
            migrationsFolder: "./src/db/migrations",
        },
    },
    auth: {
        url: loadEnvVariable("BETTER_AUTH_URL"),
        frontendUrls: loadEnvVariable("FRONTEND_URLS")
            .split(",")
            .map((url) => url.trim())
            .filter(Boolean),
        secret: loadEnvVariable("BETTER_AUTH_SECRET"),
        phoneOtpSecret: loadEnvVariable("PHONE_OTP_SECRET"),
    },
    email: {
        apiKey: loadEnvVariable("RESEND_API_KEY"),
        from: loadEnvVariable("EMAIL_FROM"),
    },
    aws: {
        region: loadEnvVariable("AWS_REGION"),
        s3Bucket: {
            profileImage: loadEnvVariable("AWS_S3_PROFILE_IMAGES_BUCKET"),
        },
        cloudfront: {
            profileImage: {
                domain: loadEnvVariable("AWS_CLOUDFRONT_DOMAIN"),
                distributionId: loadEnvVariable(
                    "AWS_CLOUDFRONT_DISTRIBUTION_ID",
                ),
            },
        },
    },
};

export default config;
