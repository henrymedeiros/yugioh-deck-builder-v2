import { describe, expect, it } from "vitest";
import { CARD_RATIO, fitCards } from "./cardLayout.js";

describe("fitCards", () => {
    it("sizes cards by the row height and packs them with a small gap", () => {
        const fit = fitCards({ width: 1000, height: 400, columns: 10, rows: 4, count: 40, gap: 4 });
        expect(fit.cardHeight).toBeCloseTo((400 - 3 * 4) / 4);
        expect(fit.cardWidth).toBeCloseTo(fit.cardHeight * CARD_RATIO);
        expect(fit.step).toBeCloseTo(fit.cardWidth + 4);
    });

    it("shrinks cards when the columns don't fit the width", () => {
        const fit = fitCards({ width: 300, height: 400, columns: 10, rows: 4, count: 40, gap: 4 });
        expect(10 * fit.cardWidth + 9 * 4).toBeCloseTo(300);
        expect(fit.cardHeight).toBeCloseTo(fit.cardWidth / CARD_RATIO);
    });

    it("overlaps cards in a single row instead of shrinking them", () => {
        const fit = fitCards({ width: 600, height: 120, columns: 15, rows: 1, count: 15, gap: 4 });
        expect(fit.cardHeight).toBeCloseTo(120);
        expect(fit.step).toBeLessThan(fit.cardWidth);
        expect(14 * fit.step + fit.cardWidth).toBeCloseTo(600);
    });

    it("doesn't overlap a single row that fits", () => {
        const fit = fitCards({ width: 1000, height: 120, columns: 15, rows: 1, count: 5, gap: 4 });
        expect(fit.step).toBeCloseTo(fit.cardWidth + 4);
    });

    it("returns nothing before the area is measured", () => {
        expect(fitCards({ width: 0, height: 0, columns: 10, rows: 4, count: 3, gap: 4 })).toBeNull();
    });
});
