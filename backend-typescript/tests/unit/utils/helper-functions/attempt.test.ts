import { attempt } from "#src/utils/helper-functions/attempt.js";
import { describe, expect, it } from "vitest";

describe("attempt", () => {
    it("should return data and null error when promise resolves", async () => {
        const promise = Promise.resolve("success");

        const [data, error] = await attempt(promise);

        expect(data).toBe("success");
        expect(error).toBeNull();
    });

    it("should return null data and an error when promise rejects", async () => {
        const promise = Promise.reject(new Error("failure"));

        const [data, error] = await attempt(promise);

        expect(data).toBeNull();
        expect(error).toBeInstanceOf(Error);
        expect(error?.message).toBe("failure");
    });

    it("should convert non-Error rejection into an Error", async () => {
        const promise = Promise.reject("Something went wrong");

        const [data, error] = await attempt(promise);

        expect(data).toBeNull();
        expect(error).toBeInstanceOf(Error);
        expect(error?.message).toBe("Something went wrong");
    });
});
