import { PostgreSqlContainer } from "@testcontainers/postgresql";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import type { TestProject } from "vitest/node";

export default async function setup(project: TestProject) {
    const container = await new PostgreSqlContainer("postgres:16-alpine")
        .withDatabase("backend_integration")
        .withUsername("integration")
        .withPassword("integration")
        .start();

    const databaseUrl = container.getConnectionUri();
    const migrationClient = postgres(databaseUrl, { max: 1 });

    try {
        await migrate(drizzle(migrationClient), {
            migrationsFolder: "./src/db/migrations",
        });
    } catch (error) {
        await migrationClient.end();
        await container.stop();
        throw error;
    }

    await migrationClient.end();
    project.provide("integrationDatabaseUrl", databaseUrl);

    return async () => {
        await container.stop();
    };
}

declare module "vitest" {
    export interface ProvidedContext {
        integrationDatabaseUrl: string;
    }
}
