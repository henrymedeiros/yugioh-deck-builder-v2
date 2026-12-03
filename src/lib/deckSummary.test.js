import { describe, expect, it } from "vitest";
import { summarize } from "./deckSummary.js";

const monster = { type: "Effect Monster", frameType: "effect" };
const spell = { type: "Spell Card", frameType: "spell" };
const trap = { type: "Trap Card", frameType: "trap" };

describe("summarize", () => {
    it("counts monsters, spells and traps in a fixed order", () => {
        expect(summarize([trap, spell, monster, spell], "main")).toEqual([
            { group: "monster", count: 1 },
            { group: "spell", count: 2 },
            { group: "trap", count: 1 },
        ]);
    });

    it("splits the Extra Deck by summon type, pendulums included", () => {
        const cards = [
            { type: "Fusion Monster", frameType: "fusion" },
            { type: "XYZ Pendulum Effect Monster", frameType: "xyz_pendulum" },
            { type: "Link Monster", frameType: "link" },
        ];
        expect(summarize(cards, "extra").map((g) => g.group)).toEqual(["fusion", "xyz", "link"]);
        expect(summarize(cards, "side")).toEqual([{ group: "monster", count: 3 }]);
    });
});
