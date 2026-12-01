import { describe, expect, it } from "vitest";
import { atLeast, choose, drawHand, groupProbability, shuffle } from "./probability.js";

describe("choose", () => {
    it("computes binomial coefficients", () => {
        expect(choose(5, 2)).toBe(10);
        expect(choose(40, 5)).toBe(658008);
        expect(choose(3, 0)).toBe(1);
        expect(choose(3, 4)).toBe(0);
    });
});

describe("atLeast (hypergeometric)", () => {
    it("matches known opening hand odds for a 40 card deck", () => {
        // 3 copies, 5 card hand: 1 - C(37,5)/C(40,5)
        expect(atLeast({ deckSize: 40, copies: 3, handSize: 5, min: 1 })).toBeCloseTo(0.33755, 4);
        // going second, 6 cards
        expect(atLeast({ deckSize: 40, copies: 3, handSize: 6, min: 1 })).toBeCloseTo(0.39433, 4);
    });

    it("is 1 when asking for zero copies and 0 when impossible", () => {
        expect(atLeast({ deckSize: 40, copies: 3, handSize: 5, min: 0 })).toBe(1);
        expect(atLeast({ deckSize: 40, copies: 3, handSize: 5, min: 4 })).toBe(0);
    });
});

describe("groupProbability", () => {
    it("equals atLeast for a single group", () => {
        const p = groupProbability({ deckSize: 40, handSize: 5, groups: [{ size: 3, min: 1 }] });
        expect(p).toBeCloseTo(atLeast({ deckSize: 40, copies: 3, handSize: 5, min: 1 }), 10);
    });

    it("computes 'at least one of A and one of B' (checked with inclusion-exclusion)", () => {
        const noA = choose(37, 5) / choose(40, 5);
        const noAB = choose(34, 5) / choose(40, 5);
        const expected = 1 - 2 * noA + noAB;
        const p = groupProbability({
            deckSize: 40,
            handSize: 5,
            groups: [
                { size: 3, min: 1 },
                { size: 3, min: 1 },
            ],
        });
        expect(p).toBeCloseTo(expected, 10);
    });

    it("supports a maximum per group (e.g. at most one brick)", () => {
        const p = groupProbability({ deckSize: 40, handSize: 5, groups: [{ size: 10, min: 0, max: 1 }] });
        const expected = (choose(30, 5) + 10 * choose(30, 4)) / choose(40, 5);
        expect(p).toBeCloseTo(expected, 10);
    });

    it("returns 0 when the groups need more cards than the hand has", () => {
        const groups = [
            { size: 3, min: 3 },
            { size: 3, min: 3 },
        ];
        expect(groupProbability({ deckSize: 40, handSize: 5, groups })).toBe(0);
    });
});

describe("shuffle / drawHand", () => {
    // Deterministic generator so the tests don't depend on luck.
    const seeded = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

    it("shuffles without losing or duplicating cards, and without mutating", () => {
        const cards = [1, 2, 3, 4, 5, 6, 7, 8];
        const shuffled = shuffle(cards, seeded(42));
        expect([...shuffled].sort()).toEqual(cards);
        expect(cards).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    });

    it("draws the first cards of a shuffled deck", () => {
        const { hand, rest } = drawHand([1, 2, 3, 4, 5, 6, 7], 5, seeded(7));
        expect(hand).toHaveLength(5);
        expect(rest).toHaveLength(2);
        expect([...hand, ...rest].sort()).toEqual([1, 2, 3, 4, 5, 6, 7]);
    });
});
