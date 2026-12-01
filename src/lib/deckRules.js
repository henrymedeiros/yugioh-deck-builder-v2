// Deck building rules. A deck is { main: Card[], extra: Card[], side: Card[] }.
import { isExtraDeckCard } from "./cards.js";

export const ZONES = ["main", "extra", "side"];
export const ZONE_LIMITS = {
    main: { min: 40, max: 60 },
    extra: { min: 0, max: 15 },
    side: { min: 0, max: 15 },
};
export const MAX_COPIES = 3;

export const emptyDeck = () => ({ main: [], extra: [], side: [] });

/** The zone a card goes to when added from the search results. */
export const zoneFor = (card) => (isExtraDeckCard(card) ? "extra" : "main");

/** Copies are counted by name: alternate artworks are the same card. */
export function countCopies(deck, name) {
    return ZONES.reduce((total, zone) => total + deck[zone].filter((card) => card.name === name).length, 0);
}

function fitsZone(card, zone) {
    return zone === "side" || zone === zoneFor(card);
}

const ok = { ok: true };
const fail = (reason) => ({ ok: false, reason });

/**
 * Checks if a card can be added to a zone.
 * `limit` lets callers lower the copy limit (banlist); defaults to 3.
 */
export function checkAdd(deck, card, zone, limit = MAX_COPIES) {
    if (!fitsZone(card, zone)) return fail("wrong-zone");
    if (deck[zone].length >= ZONE_LIMITS[zone].max) return fail("zone-full");
    if (countCopies(deck, card.name) >= Math.min(limit, MAX_COPIES)) return fail("max-copies");
    return ok;
}

/** Checks if the card at deck[from][index] can move to another zone. */
export function checkMove(deck, from, index, to) {
    const card = deck[from][index];
    if (!card) return fail("missing-card");
    if (from === to) return ok;
    if (!fitsZone(card, to)) return fail("wrong-zone");
    if (deck[to].length >= ZONE_LIMITS[to].max) return fail("zone-full");
    return ok;
}

/** Lists every problem that makes the deck illegal to play. */
export function validateDeck(deck, { copyLimit = () => MAX_COPIES } = {}) {
    const issues = [];

    if (deck.main.length < ZONE_LIMITS.main.min) {
        issues.push({ type: "main-too-small", count: deck.main.length, min: ZONE_LIMITS.main.min });
    }
    for (const zone of ZONES) {
        if (deck[zone].length > ZONE_LIMITS[zone].max) {
            issues.push({ type: "zone-too-big", zone, count: deck[zone].length, max: ZONE_LIMITS[zone].max });
        }
    }

    const seen = new Set();
    for (const card of ZONES.flatMap((zone) => deck[zone])) {
        if (seen.has(card.name)) continue;
        seen.add(card.name);
        const count = countCopies(deck, card.name);
        const limit = Math.min(copyLimit(card), MAX_COPIES);
        if (count > limit) issues.push({ type: "too-many-copies", name: card.name, count, limit });
    }
    return issues;
}
