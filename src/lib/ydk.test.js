import { describe, expect, it } from "vitest";
import { parseYdk, toYdk } from "./ydk.js";

describe("parseYdk", () => {
    it("reads main, extra and side sections", () => {
        const text = "#created by x\n#main\n1\n2\n2\n#extra\n3\n!side\n4\n";
        expect(parseYdk(text)).toEqual({
            main: ["1", "2", "2"],
            extra: ["3"],
            side: ["4"],
        });
    });

    it("keeps the last extra deck card when there is no !side line", () => {
        const text = "#main\n1\n#extra\n3\n5";
        expect(parseYdk(text).extra).toEqual(["3", "5"]);
    });

    it("handles CRLF line endings, blank lines and comments", () => {
        const text = "#main\r\n1\r\n\r\n#comment\r\n2\r\n#extra\r\n3\r\n";
        expect(parseYdk(text)).toEqual({ main: ["1", "2"], extra: ["3"], side: [] });
    });

    it("accepts a file without an extra section", () => {
        expect(parseYdk("#main\n1\n2\n")).toEqual({ main: ["1", "2"], extra: [], side: [] });
    });

    it("ignores ids that are not numbers", () => {
        expect(parseYdk("#main\n1\nabc\n2").main).toEqual(["1", "2"]);
    });

    it("returns null when the text has no #main section", () => {
        expect(parseYdk("hello world")).toBeNull();
    });
});

describe("toYdk", () => {
    it("writes the three sections in order", () => {
        expect(toYdk({ main: [1, 2], extra: [3], side: [4] })).toBe(
            "#main\n1\n2\n#extra\n3\n!side\n4\n"
        );
    });

    it("round-trips through parseYdk", () => {
        const deck = { main: ["10", "10", "20"], extra: ["30"], side: [] };
        expect(parseYdk(toYdk(deck))).toEqual(deck);
    });
});
