import { describe, expect, it } from "vitest";
import { banStatus, checkAddInFormat, copyLimit, isLegalIn, validateForFormat } from "./banlist.js";
import { emptyDeck } from "./deckRules.js";
import { copies, makeCard } from "./testCards.js";

const potOfGreed = makeCard({
    name: "Pot of Greed",
    banlist: { ban_tcg: "Forbidden", ban_ocg: "Forbidden", ban_goat: "Limited" },
    formats: ["TCG", "OCG", "GOAT"],
});
const ash = makeCard({ name: "Ash Blossom", banlist: { ban_ocg: "Semi-Limited" }, formats: ["TCG", "OCG"] });
const filler = (n) => Array.from({ length: n }, () => makeCard({ formats: ["TCG", "OCG", "GOAT"] }));

describe("banStatus / copyLimit", () => {
    it("reads the status for the chosen format", () => {
        expect(banStatus(potOfGreed, "tcg")).toBe("Forbidden");
        expect(banStatus(potOfGreed, "goat")).toBe("Limited");
        expect(banStatus(ash, "tcg")).toBeNull();
    });

    it("maps Forbidden / Limited / Semi-Limited / unlimited to 0 / 1 / 2 / 3", () => {
        expect(copyLimit(potOfGreed, "tcg")).toBe(0);
        expect(copyLimit(potOfGreed, "goat")).toBe(1);
        expect(copyLimit(ash, "ocg")).toBe(2);
        expect(copyLimit(ash, "tcg")).toBe(3);
    });
});

describe("isLegalIn", () => {
    it("checks the card was released in the format", () => {
        expect(isLegalIn(ash, "goat")).toBe(false);
        expect(isLegalIn(ash, "tcg")).toBe(true);
    });

    it("assumes legal when the format list is unknown", () => {
        expect(isLegalIn(makeCard({ formats: null }), "goat")).toBe(true);
    });
});

describe("validateForFormat", () => {
    it("reports forbidden cards and cards over their limit", () => {
        const deck = { ...emptyDeck(), main: [potOfGreed, ...copies(ash, 3), ...filler(36)] };
        expect(validateForFormat(deck, "tcg")).toContainEqual({ type: "too-many-copies", name: "Pot of Greed", count: 1, limit: 0 });
        expect(validateForFormat(deck, "ocg")).toContainEqual({ type: "too-many-copies", name: "Ash Blossom", count: 3, limit: 2 });
    });

    it("reports cards that don't exist in the format", () => {
        const deck = { ...emptyDeck(), main: [ash, ...filler(39)] };
        expect(validateForFormat(deck, "goat")).toContainEqual({ type: "not-in-format", name: "Ash Blossom" });
    });

    it("accepts a legal deck", () => {
        const deck = { ...emptyDeck(), main: [potOfGreed, ...filler(39)] };
        expect(validateForFormat(deck, "goat")).toEqual([]);
    });
});

describe("checkAddInFormat", () => {
    it("blocks a Limited card after its one copy", () => {
        const deck = { ...emptyDeck(), main: [potOfGreed] };
        expect(checkAddInFormat(deck, potOfGreed, "main", "goat")).toEqual({ ok: false, reason: "banlist", status: "Limited", limit: 1 });
    });

    it("blocks Forbidden cards entirely", () => {
        expect(checkAddInFormat(emptyDeck(), potOfGreed, "main", "tcg")).toEqual({ ok: false, reason: "banlist", status: "Forbidden", limit: 0 });
    });

    it("counts copies in the side deck too", () => {
        const deck = { ...emptyDeck(), main: [ash], side: [ash] };
        expect(checkAddInFormat(deck, ash, "main", "ocg").reason).toBe("banlist");
        expect(checkAddInFormat(deck, ash, "main", "tcg").ok).toBe(true);
    });

    it("keeps the other rules", () => {
        const deck = { ...emptyDeck(), main: copies(ash, 3) };
        expect(checkAddInFormat(deck, ash, "main", "tcg")).toEqual({ ok: false, reason: "max-copies" });
    });
});
