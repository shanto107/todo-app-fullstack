import { describe, expect, it } from "vitest";

import { isUniqueViolation } from "../../../../src/utils/errors/db-errors.js";

describe("isUniqueViolation", () => {
    it("returns true for a PostgreSQL unique constraint error", () => {
        const error = Object.assign(new Error("duplicate key"), {
            code: "23505",
        });

        expect(isUniqueViolation(error)).toBe(true);
    });

    it("returns false for a PostgreSQL error with a different code", () => {
        const error = Object.assign(new Error("foreign key violation"), {
            code: "23503",
        });

        expect(isUniqueViolation(error)).toBe(false);
    });

    it("returns false when the error code is not a string", () => {
        const error = Object.assign(new Error("invalid code"), { code: 23505 });

        expect(isUniqueViolation(error)).toBe(false);
    });

    it.each([null, undefined, "23505", { code: "23505" }, 23505])(
        "returns false for non-Error input %j",
        (error) => {
            expect(isUniqueViolation(error)).toBe(false);
        },
    );

    it("finds a unique violation in a nested Error cause", () => {
        const databaseError = Object.assign(new Error("duplicate key"), {
            code: "23505",
        });
        const wrappedError = new Error("repository operation failed", {
            cause: new Error("database operation failed", {
                cause: databaseError,
            }),
        });

        expect(isUniqueViolation(wrappedError)).toBe(true);
    });

    it("returns false when the Error cause chain has no unique violation", () => {
        const wrappedError = new Error("outer", {
            cause: Object.assign(new Error("inner"), { code: "23503" }),
        });

        expect(isUniqueViolation(wrappedError)).toBe(false);
    });
});
