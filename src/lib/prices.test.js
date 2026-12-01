import { describe, expect, it } from "vitest";
import { cardPrice, deckPrice, priceBreakdown } from "./prices.js";
import { emptyDeck } from "./deckRules.js";
import { makeCard } from "./testCards.js";

const ash = makeCard({ name: "Ash", prices: { tcgplayer_price: "1.50", cardmarket_price: "0.90" } });
const pot = makeCard({ name: "Pot", prices: { tcgplayer_price: "4.00", cardmarket_price: "0" } });
const noPrice = makeCard({ name: "New card", prices: {} });

describe("cardPrice", () => {
    it("reads the price of the chosen store", () => {
        expect(cardPrice(ash, "tcgplayer")).toBe(1.5);
        expect(cardPrice(ash, "cardmarket")).toBe(0.9);
    });

    it("treats missing or zero prices as unknown", () => {
        expect(cardPrice(pot, "cardmarket")).toBeNull();
        expect(cardPrice(noPrice, "tcgplayer")).toBeNull();
    });
});

describe("deckPrice", () => {
    it("adds every copy and counts the cards without a price", () => {
        expect(deckPrice([ash, ash, pot, noPrice], "tcgplayer")).toEqual({ total: 7, missing: 1 });
        expect(deckPrice([ash, pot], "cardmarket")).toEqual({ total: 0.9, missing: 1 });
    });
});

describe("priceBreakdown", () => {
    it("groups copies per zone, most expensive first", () => {
        const deck = { ...emptyDeck(), main: [ash, pot, ash], side: [noPrice] };
        expect(priceBreakdown(deck, "tcgplayer")).toEqual([
            { zone: "main", name: "Pot", copies: 1, unit: 4, subtotal: 4 },
            { zone: "main", name: "Ash", copies: 2, unit: 1.5, subtotal: 3 },
            { zone: "side", name: "New card", copies: 1, unit: null, subtotal: null },
        ]);
    });
});
