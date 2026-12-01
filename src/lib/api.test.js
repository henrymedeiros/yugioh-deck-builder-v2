import { describe, expect, it } from "vitest";
import { resolveDeck } from "./api.js";
import { makeCard } from "./testCards.js";

describe("resolveDeck", () => {
    const ash = makeCard({ id: 14558127, name: "Ash Blossom" });
    const cardsById = new Map([[14558127, ash]]);

    it("turns lists of ids into cards, keeping order and copies", () => {
        const { deck } = resolveDeck({ main: ["14558127", "14558127"], extra: [], side: ["14558127"] }, cardsById);
        expect(deck.main).toEqual([ash, ash]);
        expect(deck.side).toEqual([ash]);
    });

    it("reports ids that were not found instead of failing", () => {
        const { deck, missing } = resolveDeck({ main: ["14558127", "1"], extra: ["2"], side: [] }, cardsById);
        expect(deck.main).toEqual([ash]);
        expect(missing).toEqual(["1", "2"]);
    });
});
