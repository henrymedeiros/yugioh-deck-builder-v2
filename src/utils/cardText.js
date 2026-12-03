import { isSpell, isTrap } from "../lib/cards.js";

/** "Dragon / Effect", "Field Spell", "Counter Trap". */
export function cardKind(card) {
    if (isSpell(card)) return `${card.race ?? ""} Spell`.trim();
    if (isTrap(card)) return `${card.race ?? ""} Trap`.trim();
    if (card.typeline?.length) return card.typeline.join(" / ");
    return [card.race, card.type].filter(Boolean).join(" / ");
}

const isLink = (card) => card.linkval != null || /link/i.test(card.type ?? "");
const isXyz = (card) => /xyz/i.test(`${card.frameType ?? ""} ${card.type ?? ""}`);

/** Level, Rank or Link rating of a monster: { key, value } or null. */
export function cardLevel(card) {
    if (isSpell(card) || isTrap(card)) return null;
    if (isLink(card)) return card.linkval != null ? { key: "info.link", value: card.linkval } : null;
    if (card.level == null) return null;
    return { key: isXyz(card) ? "info.rank" : "info.level", value: card.level };
}
