import loadEnvVariable from "#src/utils/helper-functions/load-env-variables.js";
import { afterEach } from "node:test";
import { describe, expect, it, vi } from "vitest";

describe("loadEnvVariable", () => {
    afterEach(() => {
        vi.unstubAllEnvs();
    });

    it("should return a env variable value when it exists", () => {
        const envVariableKey = "TEST_ENV_VARIABLE";
        const envVariableValue = "test_value";
        vi.stubEnv(envVariableKey, envVariableValue);

        const result = loadEnvVariable(envVariableKey);

        expect(result).toBe(envVariableValue);
    });

    it("should throw an error when the env variable does not exist", () => {
        const envVariableKey = "NON_EXISTENT_ENV_VARIABLE";

        expect(() => loadEnvVariable(envVariableKey)).toThrow(
            `Unable to load ENV Variable ${envVariableKey}!`,
        );
    });

    it("should throw an error when the env variable is empty", () => {
        const envVariableKey = "EMPTY_ENV_VARIABLE";
        vi.stubEnv(envVariableKey, "");

        expect(() => loadEnvVariable(envVariableKey)).toThrow(
            `Unable to load ENV Variable ${envVariableKey}!`,
        );
    });
});
