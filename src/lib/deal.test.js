import { describe, expect, it } from "vitest";
import { dealOffset, dealStagger, dealTotal } from "./deal.js";

describe("deal timing", () => {
    it("keeps even a full 90 card deck under 2.5 seconds", () => {
        expect(dealTotal(90)).toBeLessThanOrEqual(2500);
        expect(dealTotal(44)).toBeLessThanOrEqual(2500);
    });

    it("deals small decks at the normal pace", () => {
        expect(dealStagger(10)).toBe(45);
        expect(dealTotal(1)).toBe(dealTotal(0) + 0);
    });

    it("deals Main, then Extra, then Side", () => {
        const deck = { main: [1, 2, 3], extra: [4, 5], side: [6] };
        expect([dealOffset(deck, "main"), dealOffset(deck, "extra"), dealOffset(deck, "side")]).toEqual([0, 3, 5]);
    });
});
