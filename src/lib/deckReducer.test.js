import { describe, expect, it } from "vitest";
import { deckReducer } from "./deckReducer.js";
import { emptyDeck } from "./deckRules.js";
import { copies, extraMonster, makeCard } from "./testCards.js";

describe("deckReducer", () => {
    it("adds a card to its zone", () => {
        const card = makeCard();
        expect(deckReducer(emptyDeck(), { type: "add", card, zone: "main" }).main).toEqual([card]);
    });

    it("adds a card at a position", () => {
        const [a, b, c] = [makeCard(), makeCard(), makeCard()];
        const deck = { ...emptyDeck(), main: [a, b] };
        expect(deckReducer(deck, { type: "add", card: c, zone: "main", toIndex: 1 }).main).toEqual([a, c, b]);
    });

    it("ignores an add that breaks the rules", () => {
        const card = makeCard();
        const deck = { ...emptyDeck(), main: copies(card, 3) };
        expect(deckReducer(deck, { type: "add", card, zone: "main" })).toBe(deck);
        expect(deckReducer(emptyDeck(), { type: "add", card: extraMonster(), zone: "main" }).main).toEqual([]);
    });

    it("removes the card at an index", () => {
        const [a, b] = [makeCard(), makeCard()];
        const deck = { ...emptyDeck(), main: [a, b] };
        expect(deckReducer(deck, { type: "remove", zone: "main", index: 0 }).main).toEqual([b]);
    });

    it("moves a card between zones, optionally to a position", () => {
        const [a, b, c] = [makeCard(), makeCard(), makeCard()];
        const deck = { ...emptyDeck(), main: [a, b], side: [c] };
        const moved = deckReducer(deck, { type: "move", from: "main", index: 1, to: "side", toIndex: 0 });
        expect(moved.main).toEqual([a]);
        expect(moved.side).toEqual([b, c]);
    });

    it("reorders inside the same zone", () => {
        const [a, b, c] = [makeCard(), makeCard(), makeCard()];
        const deck = { ...emptyDeck(), main: [a, b, c] };
        expect(deckReducer(deck, { type: "move", from: "main", index: 0, to: "main", toIndex: 2 }).main).toEqual([b, c, a]);
    });

    it("replaces and clears the whole deck", () => {
        const card = makeCard();
        const set = deckReducer(emptyDeck(), { type: "set", deck: { main: [card] } });
        expect(set).toEqual({ main: [card], extra: [], side: [] });
        expect(deckReducer(set, { type: "clear" })).toEqual(emptyDeck());
    });
});
