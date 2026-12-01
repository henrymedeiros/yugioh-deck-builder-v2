import { describe, expect, it } from "vitest";
import { sortCards, sortDeck } from "./sort.js";
import { emptyDeck } from "./deckRules.js";
import { makeCard, spell, trap } from "./testCards.js";

const names = (cards) => cards.map((card) => card.name);

describe("sortCards", () => {
    it("puts monsters first, then spells, then traps", () => {
        const cards = [trap({ name: "T" }), spell({ name: "S" }), makeCard({ name: "M" })];
        expect(names(sortCards(cards))).toEqual(["M", "S", "T"]);
    });

    it("orders monsters by kind, then highest level, then name", () => {
        const cards = [
            makeCard({ name: "Ritual", frameType: "ritual", level: 8 }),
            makeCard({ name: "Effect 4 B", level: 4 }),
            makeCard({ name: "Normal", frameType: "normal", level: 4 }),
            makeCard({ name: "Effect 7", level: 7 }),
            makeCard({ name: "Effect 4 A", level: 4 }),
        ];
        expect(names(sortCards(cards))).toEqual(["Normal", "Effect 7", "Effect 4 A", "Effect 4 B", "Ritual"]);
    });

    it("orders extra deck monsters Fusion, Synchro, Xyz, Link", () => {
        const cards = [
            makeCard({ name: "L", frameType: "link", linkval: 2, level: undefined }),
            makeCard({ name: "X", frameType: "xyz", level: 4 }),
            makeCard({ name: "F", frameType: "fusion", level: 8 }),
            makeCard({ name: "S", frameType: "synchro", level: 8 }),
        ];
        expect(names(sortCards(cards))).toEqual(["F", "S", "X", "L"]);
    });

    it("keeps copies of the same card together and does not mutate the input", () => {
        const a = makeCard({ name: "A" });
        const b = makeCard({ name: "B" });
        const input = [a, b, a];
        expect(sortCards(input)).toEqual([a, a, b]);
        expect(input).toEqual([a, b, a]);
    });
});

describe("sortDeck", () => {
    it("sorts every zone", () => {
        const deck = { ...emptyDeck(), main: [spell({ name: "S" }), makeCard({ name: "M" })], side: [trap({ name: "T" }), makeCard({ name: "M2" })] };
        const sorted = sortDeck(deck);
        expect(names(sorted.main)).toEqual(["M", "S"]);
        expect(names(sorted.side)).toEqual(["M2", "T"]);
    });
});
