import { describe, expect, it } from "vitest";
import { checkAdd, checkMove, countCopies, emptyDeck, validateDeck, zoneFor } from "./deckRules.js";
import { copies, extraMonster, makeCard, spell } from "./testCards.js";

const deckWith = (zones) => ({ ...emptyDeck(), ...zones });

describe("zoneFor", () => {
    it("sends Fusion, Synchro, Xyz and Link monsters to the extra deck", () => {
        for (const frameType of ["fusion", "synchro", "xyz", "link", "xyz_pendulum", "synchro_pendulum", "fusion_pendulum"]) {
            expect(zoneFor(extraMonster(frameType))).toBe("extra");
        }
    });

    it("sends main deck monsters, spells and traps to the main deck", () => {
        expect(zoneFor(makeCard())).toBe("main");
        expect(zoneFor(makeCard({ frameType: "effect_pendulum" }))).toBe("main");
        expect(zoneFor(spell())).toBe("main");
    });
});

describe("countCopies", () => {
    it("counts copies by name across main, extra and side", () => {
        const ash = makeCard({ name: "Ash Blossom" });
        const altArt = { ...ash, id: 99 }; // alternate artwork, same card
        const deck = deckWith({ main: [ash, altArt], side: [ash] });
        expect(countCopies(deck, "Ash Blossom")).toBe(3);
    });
});

describe("checkAdd", () => {
    it("allows up to 3 copies of a card", () => {
        const card = makeCard();
        expect(checkAdd(deckWith({ main: copies(card, 2) }), card, "main")).toEqual({ ok: true });
        expect(checkAdd(deckWith({ main: copies(card, 2), side: [card] }), card, "main")).toEqual({
            ok: false,
            reason: "max-copies",
        });
    });

    it("rejects a main deck card in the extra deck and vice versa", () => {
        expect(checkAdd(emptyDeck(), makeCard(), "extra").reason).toBe("wrong-zone");
        expect(checkAdd(emptyDeck(), extraMonster(), "main").reason).toBe("wrong-zone");
    });

    it("accepts any card in the side deck", () => {
        expect(checkAdd(emptyDeck(), extraMonster(), "side").ok).toBe(true);
        expect(checkAdd(emptyDeck(), spell(), "side").ok).toBe(true);
    });

    it("rejects cards when the zone is full (60 / 15 / 15)", () => {
        const fill = (n) => Array.from({ length: n }, () => makeCard());
        expect(checkAdd(deckWith({ main: fill(60) }), makeCard(), "main").reason).toBe("zone-full");
        expect(checkAdd(deckWith({ extra: fill(15) }), extraMonster(), "extra").reason).toBe("zone-full");
        expect(checkAdd(deckWith({ side: fill(15) }), makeCard(), "side").reason).toBe("zone-full");
    });
});

describe("checkMove", () => {
    it("moves without counting the card twice for the copy limit", () => {
        const card = makeCard();
        const deck = deckWith({ main: copies(card, 3) });
        expect(checkMove(deck, "main", 0, "side")).toEqual({ ok: true });
    });

    it("rejects moving into a full zone or the wrong zone", () => {
        const sideFull = deckWith({ main: [makeCard()], side: Array.from({ length: 15 }, () => makeCard()) });
        expect(checkMove(sideFull, "main", 0, "side").reason).toBe("zone-full");
        expect(checkMove(deckWith({ side: [extraMonster()] }), "side", 0, "main").reason).toBe("wrong-zone");
    });
});

describe("validateDeck", () => {
    it("reports a main deck under 40 cards", () => {
        const deck = deckWith({ main: Array.from({ length: 39 }, () => makeCard()) });
        expect(validateDeck(deck)).toContainEqual({ type: "main-too-small", count: 39, min: 40 });
    });

    it("has no issues for a 40 card deck with 3 copies max", () => {
        const deck = deckWith({ main: Array.from({ length: 40 }, () => makeCard()) });
        expect(validateDeck(deck)).toEqual([]);
    });

    it("reports cards over the copy limit (e.g. after loading a file)", () => {
        const card = makeCard({ name: "Pot of Greed" });
        const deck = deckWith({ main: [...copies(card, 4), ...Array.from({ length: 36 }, () => makeCard())] });
        expect(validateDeck(deck)).toContainEqual({ type: "too-many-copies", name: "Pot of Greed", count: 4, limit: 3 });
    });
});
