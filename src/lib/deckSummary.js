import { isSpell, isTrap } from "./cards.js";

// Card frame colors, used for counts and the deck bar (the only color in the UI
// besides the banlist marks).
export const GROUP_COLORS = {
    monster: "#c0602b",
    spell: "#1d8c6e",
    trap: "#a8457a",
    fusion: "#6e4a9e",
    synchro: "#e6e6e6",
    xyz: "#4a4a4a",
    link: "#1f5aa8",
};

const EXTRA_GROUPS = ["fusion", "synchro", "xyz", "link"];
const ORDER = ["monster", "spell", "trap", ...EXTRA_GROUPS];

/** Group a card is counted in. Extra Deck monsters are split by summon type in the Extra Deck. */
export function groupOf(card, zone) {
    if (isSpell(card)) return "spell";
    if (isTrap(card)) return "trap";
    if (zone === "extra") {
        const type = `${card.frameType ?? ""} ${card.type ?? ""}`.toLowerCase();
        return EXTRA_GROUPS.find((group) => type.includes(group)) ?? "monster";
    }
    return "monster";
}

/** Cards per group, in a fixed order, leaving out empty groups: [{ group, count }]. */
export function summarize(cards, zone) {
    const counts = new Map();
    for (const card of cards) {
        const group = groupOf(card, zone);
        counts.set(group, (counts.get(group) ?? 0) + 1);
    }
    return ORDER.filter((group) => counts.has(group)).map((group) => ({ group, count: counts.get(group) }));
}
