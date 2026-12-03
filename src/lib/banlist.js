// Forbidden & Limited lists per format, from the card data of the YGOPRODeck API
// (banlist_info.ban_tcg / ban_ocg / ban_goat and misc_info.formats).
import { checkAdd, countCopies, MAX_COPIES, validateDeck, ZONES } from "./deckRules.js";

export const FORMATS = {
    tcg: { label: "TCG", apiName: "TCG" },
    ocg: { label: "OCG", apiName: "OCG" },
    goat: { label: "GOAT", apiName: "GOAT" },
};
export const DEFAULT_FORMAT = "tcg";

const LIMITS = { Forbidden: 0, Limited: 1, "Semi-Limited": 2 };

/** "Forbidden", "Limited", "Semi-Limited" or null when unlimited. */
export function banStatus(card, format) {
    const status = card.banlist?.[`ban_${format}`];
    return status in LIMITS ? status : null;
}

export function copyLimit(card, format) {
    return LIMITS[banStatus(card, format)] ?? MAX_COPIES;
}

/**
 * checkAdd plus the format's banlist: Forbidden cards can't be added and
 * Limited / Semi-Limited ones stop at 1 / 2 copies (Main, Extra and Side together).
 * Cards already in the deck stay when the format changes; validateForFormat reports them.
 */
export function checkAddInFormat(deck, card, zone, format) {
    const result = checkAdd(deck, card, zone);
    if (!result.ok) return result;
    const limit = copyLimit(card, format);
    if (countCopies(deck, card.name) >= limit) return { ok: false, reason: "banlist", status: banStatus(card, format), limit };
    return result;
}

/** False when the card was never released in the format (e.g. new cards in GOAT). */
export function isLegalIn(card, format) {
    if (!Array.isArray(card.formats)) return true;
    return card.formats.includes(FORMATS[format].apiName);
}

/** Every rule problem plus the banlist problems for the format. */
export function validateForFormat(deck, format) {
    const issues = validateDeck(deck, { copyLimit: (card) => copyLimit(card, format) });
    const reported = new Set();
    for (const card of ZONES.flatMap((zone) => deck[zone])) {
        if (reported.has(card.name) || isLegalIn(card, format)) continue;
        reported.add(card.name);
        issues.push({ type: "not-in-format", name: card.name });
    }
    return issues;
}
