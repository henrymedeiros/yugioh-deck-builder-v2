import { describe, expect, it } from "vitest";
import { decodeYdke, encodeYdke, parseDeckText, readShareHash, shareUrl, toTextList } from "./share.js";
import { emptyDeck } from "./deckRules.js";
import { makeCard } from "./testCards.js";

// Reference encoding: base64 of little-endian uint32 passcodes.
const b64 = (ids) => Buffer.from(new Uint32Array(ids).buffer).toString("base64");

describe("ydke", () => {
    it("encodes main, extra and side as base64 little-endian uint32 lists", () => {
        const ydke = encodeYdke({ main: [89631139, 89631139], extra: [23995346], side: [] });
        expect(ydke).toBe(`ydke://${b64([89631139, 89631139])}!${b64([23995346])}!!`);
    });

    it("decodes what it encodes", () => {
        const ids = { main: [14558127, 14558127, 55144522], extra: [23995346], side: [97077563] };
        expect(decodeYdke(encodeYdke(ids))).toEqual(ids);
    });

    it("decodes a ydke string made by other tools", () => {
        expect(decodeYdke(`ydke://${b64([46986414])}!!${b64([44095762])}!`)).toEqual({
            main: [46986414],
            extra: [],
            side: [44095762],
        });
    });

    it("returns null for text that is not ydke", () => {
        expect(decodeYdke("hello")).toBeNull();
        expect(decodeYdke("ydke://not base64 at all!!!")).toBeNull();
    });
});

describe("parseDeckText", () => {
    it("accepts ydke:// strings and .ydk files", () => {
        expect(parseDeckText(`  ydke://${b64([1])}!!!  `)).toEqual({ main: ["1"], extra: [], side: [] });
        expect(parseDeckText("#main\n1\n#extra\n!side\n")).toEqual({ main: ["1"], extra: [], side: [] });
        expect(parseDeckText("whatever")).toBeNull();
    });
});

describe("toTextList", () => {
    it("lists each card once with its number of copies", () => {
        const pot = makeCard({ name: "Pot of Greed" });
        const ash = makeCard({ name: "Ash Blossom" });
        const xyz = makeCard({ name: "Some Xyz", frameType: "xyz" });
        const deck = { ...emptyDeck(), main: [pot, ash, pot], extra: [xyz] };
        expect(toTextList(deck, "My deck")).toBe(
            ["My deck", "", "Main Deck (3)", "2x Pot of Greed", "1x Ash Blossom", "", "Extra Deck (1)", "1x Some Xyz"].join("\n")
        );
    });
});

describe("share links", () => {
    it("round-trips the deck and its name through the URL hash", () => {
        const url = shareUrl({ main: [1, 1, 2], extra: [3], side: [] }, "Ash & friends", "https://example.com/");
        expect(url.startsWith("https://example.com/#deck=")).toBe(true);
        expect(readShareHash(new URL(url).hash)).toEqual({
            ids: { main: ["1", "1", "2"], extra: ["3"], side: [] },
            name: "Ash & friends",
        });
    });

    it("ignores hashes without a deck", () => {
        expect(readShareHash("")).toBeNull();
        expect(readShareHash("#something")).toBeNull();
    });
});
