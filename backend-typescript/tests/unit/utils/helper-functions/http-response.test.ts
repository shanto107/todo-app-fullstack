import {
    sendError,
    sendSuccess,
} from "#src/utils/helper-functions/http-response.js";
import { describe, expect, it, vi } from "vitest";

function createMockExpressResponse() {
    const res = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn(),
    } as unknown as import("express").Response & {
        status: ReturnType<typeof vi.fn>;
        json: ReturnType<typeof vi.fn>;
    };
    return res;
}

describe("sendSuccess", () => {
    it("sends a successful response with the correct structure", () => {
        const res = createMockExpressResponse();
        const statusCode = 200;
        const code = "SUCCESS";
        const message = "successful response";
        const data = { key: "value" };

        sendSuccess(res, statusCode, code, message, data);

        expect(res.status).toHaveBeenCalledWith(statusCode);
        expect(res.json).toHaveBeenCalledWith({
            success: true,
            code,
            message,
            data,
            errors: null,
        });
    });

    it("preserves array data", () => {
        const res = createMockExpressResponse();
        const statusCode = 200;
        const code = "SUCCESS";
        const message = "successful response";
        const data = [{ key: "value" }, { key: "another value" }];

        sendSuccess(res, statusCode, code, message, data);

        expect(res.status).toHaveBeenCalledWith(statusCode);
        expect(res.json).toHaveBeenCalledWith({
            success: true,
            code,
            message,
            data,
            errors: null,
        });
    });
});

describe("sendError", () => {
    it("sends an error response with the correct structure", () => {
        const res = createMockExpressResponse();
        const statusCode = 400;
        const code = "ERROR";
        const message = "error response";
        const errors = [{ message: "Invalid input", field: "username" }];

        sendError(res, statusCode, code, message, errors);

        expect(res.status).toHaveBeenCalledWith(statusCode);
        expect(res.json).toHaveBeenCalledWith({
            success: false,
            code,
            message,
            data: null,
            errors,
        });
    });

    it("handles null errors", () => {
        const res = createMockExpressResponse();
        const statusCode = 500;
        const code = "SERVER_ERROR";
        const message = "internal server error";

        sendError(res, statusCode, code, message, null);

        expect(res.status).toHaveBeenCalledWith(statusCode);
        expect(res.json).toHaveBeenCalledWith({
            success: false,
            code,
            message,
            data: null,
            errors: null,
        });
    });
});
