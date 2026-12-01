import { describe, expect, it } from "vitest";
import { IMAGE_LAYOUT as L, layoutDeckImage, proxiedImageUrl } from "./deckImage.js";
import { emptyDeck } from "./deckRules.js";
import { makeCard } from "./testCards.js";

const cards = (n) => Array.from({ length: n }, () => makeCard());

describe("layoutDeckImage", () => {
    it("wraps cards in rows of 10 and skips empty zones", () => {
        const layout = layoutDeckImage({ ...emptyDeck(), main: cards(23), side: cards(2) });
        expect(layout.titles.map((t) => t.text)).toEqual(["Main Deck (23)", "Side Deck (2)"]);
        const main = layout.items.slice(0, 23);
        expect(new Set(main.map((item) => item.y)).size).toBe(3); // 10 + 10 + 3
        expect(main[10].x).toBe(main[0].x);
        expect(main[1].x - main[0].x).toBe(L.cardWidth + L.gap);
    });

    it("keeps every card inside the image", () => {
        const layout = layoutDeckImage({ main: cards(60), extra: cards(15), side: cards(15) });
        for (const item of layout.items) {
            expect(item.x + L.cardWidth).toBeLessThanOrEqual(layout.width);
            expect(item.y + L.cardHeight).toBeLessThanOrEqual(layout.height);
        }
        expect(layout.items).toHaveLength(90);
    });
});

describe("proxiedImageUrl", () => {
    it("goes through an image proxy that allows canvas export (CORS)", () => {
        expect(proxiedImageUrl("https://images.ygoprodeck.com/images/cards_small/1.jpg")).toBe(
            "https://images.weserv.nl/?url=images.ygoprodeck.com%2Fimages%2Fcards_small%2F1.jpg"
        );
    });
});
