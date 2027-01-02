import { describe, expect, it } from "vitest";

import { BadRequestError } from "../../../../src/utils/errors/app-error.js";
import { sanitizeText } from "../../../../src/utils/helper-functions/sanitize.js";

describe("sanitizeText", () => {
    describe("title", () => {
        it("trims surrounding whitespace and collapses internal whitespace", () => {
            expect(
                sanitizeText("title", "  Fix   the\n   broken\tlink  "),
            ).toBe("Fix the broken link");
        });

        it("removes HTML tags while keeping their text", () => {
            expect(
                sanitizeText("title", "<b>Important</b> <i>update</i>"),
            ).toBe("Important update");
        });

        it("counts the sanitized title length and accepts 256 characters", () => {
            const title = "a".repeat(256);

            expect(sanitizeText("title", title)).toBe(title);
        });

        it("throws BadRequestError when the sanitized title exceeds 256 characters", () => {
            expect(() => sanitizeText("title", "a".repeat(257))).toThrow(
                new BadRequestError("Title too long!"),
            );
        });

        it.each(["", "   \n\t  ", "<b></b>", "<script>Dangerous</script>"])(
            "throws BadRequestError when input %j sanitizes to an empty title",
            (input) => {
                expect(() => sanitizeText("title", input)).toThrow(
                    new BadRequestError("Invalid Title!"),
                );
            },
        );
    });

    describe("description", () => {
        it("keeps the supported formatting tags and permitted attributes", () => {
            const description =
                '<p class="note" style="text-align:center">A <strong>bold</strong> and <em>clear</em> note</p>' +
                "<h2>Heading</h2><h3>Subheading</h3><h4>Small heading</h4>" +
                '<ul data-type="bulletList"><li data-type="taskItem" data-checked="true">Task</li></ul>' +
                "<ol><li>First</li></ol><blockquote>Quote</blockquote>" +
                "<pre><code>const answer = 42;</code></pre><p>Line<br />break</p>" +
                '<a href="https://example.com" target="_blank" rel="noreferrer">Link</a>';

            expect(sanitizeText("description", description)).toBe(description);
        });

        it("preserves safe data-type and data-checked values on ul and li", () => {
            const input =
                '<ul data-type="bulletList"><li data-type="taskItem" data-checked="true">Task</li></ul>';

            expect(sanitizeText("description", input)).toBe(input);
        });

        it("keeps dangerous-looking values inert when they are in allowed data attributes", () => {
            const input =
                '<ul data-type="javascript:alert(1)"><li data-type="onmouseover=alert(1)" data-checked="<script>alert(1)</script>">Task</li></ul>';

            const sanitized = sanitizeText("description", input);

            expect(sanitized).toBe(
                '<ul data-type="javascript:alert(1)"><li data-type="onmouseover=alert(1)" data-checked="&lt;script&gt;alert(1)&lt;/script&gt;">Task</li></ul>',
            );
            expect(sanitized).not.toContain("<script>");
            expect(sanitized).not.toMatch(/\sonmouseover=/);
        });

        it("removes unsupported tags, script content, and unsafe attributes", () => {
            const input =
                '<p onclick="run()" class="safe">Keep <img src="x" onerror="run()">this</p>' +
                "<script>alert(1)</script>" +
                '<a href="javascript:alert(1)" onclick="run()">Unsafe link</a>';

            expect(sanitizeText("description", input)).toBe(
                '<p class="safe">Keep this</p><a>Unsafe link</a>',
            );
        });

        it("keeps only allowed text-align styles", () => {
            const input =
                '<p style="text-align: center; color: red">Centered</p>' +
                '<h2 style="text-align: left">Left</h2>' +
                '<h3 style="text-align: expression(alert(1))">Unsafe</h3>';

            expect(sanitizeText("description", input)).toBe(
                '<p style="text-align:center">Centered</p>' +
                    '<h2 style="text-align:left">Left</h2>' +
                    "<h3>Unsafe</h3>",
            );
        });

        it("trims the result and collapses repeated spaces and tabs", () => {
            expect(
                sanitizeText("description", " \t<p>  one\t\t two   </p> \n"),
            ).toBe("<p> one two </p>");
        });

        it("accepts an empty description", () => {
            expect(sanitizeText("description", " \n\t ")).toBe("");
        });

        it("accepts a sanitized description of exactly 1000 characters", () => {
            const description = "a".repeat(1000);

            expect(sanitizeText("description", description)).toBe(description);
        });

        it("throws BadRequestError when the sanitized description exceeds 1000 characters", () => {
            expect(() => sanitizeText("description", "a".repeat(1001))).toThrow(
                new BadRequestError("Description too long!"),
            );
        });

        it("checks description length after removing unsafe markup", () => {
            const input = `<script>${"x".repeat(1200)}</script>ok`;

            expect(sanitizeText("description", input)).toBe("ok");
        });
    });
});
