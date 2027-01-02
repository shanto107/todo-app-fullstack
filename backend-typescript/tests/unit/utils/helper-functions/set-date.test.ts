import { describe, expect, it } from "vitest";

import setDate from "../../../../src/utils/helper-functions/set-date.js";

describe("setDate", () => {
    it("sets the UTC time to the start of the date for 'from'", () => {
        expect(setDate("from", "2025-04-17T14:35:26.123Z").toISOString()).toBe(
            "2025-04-17T00:00:00.000Z",
        );
    });

    it("sets the UTC time to the end of the date for 'to'", () => {
        expect(setDate("to", "2025-04-17T14:35:26.123Z").toISOString()).toBe(
            "2025-04-17T23:59:59.999Z",
        );
    });

    it("accepts a date-only string", () => {
        expect(setDate("from", "2025-04-17").toISOString()).toBe(
            "2025-04-17T00:00:00.000Z",
        );
        expect(setDate("to", "2025-04-17").toISOString()).toBe(
            "2025-04-17T23:59:59.999Z",
        );
    });

    it("uses the UTC calendar date for timestamps with an offset", () => {
        // This timestamp is already on April 18 in UTC.
        const input = "2025-04-17T23:30:00-02:00";

        expect(setDate("from", input).toISOString()).toBe(
            "2025-04-18T00:00:00.000Z",
        );
        expect(setDate("to", input).toISOString()).toBe(
            "2025-04-18T23:59:59.999Z",
        );
    });

    it("normalizes an out-of-range day according to JavaScript Date parsing", () => {
        expect(setDate("from", "2025-02-30").toISOString()).toBe(
            "2025-03-02T00:00:00.000Z",
        );
        expect(setDate("to", "2025-02-30").toISOString()).toBe(
            "2025-03-02T23:59:59.999Z",
        );
    });

    it.each(["", "not-a-date", "2025-13-01"])(
        "throws for invalid date input %j",
        (input) => {
            expect(() => setDate("from", input)).toThrow("Invalid date!");
            expect(() => setDate("to", input)).toThrow("Invalid date!");
        },
    );
});
