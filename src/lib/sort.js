import { ZONES } from "./deckRules.js";

// Order of card kinds, like the in-game deck editor: main deck monsters,
// spells, traps, then extra deck monsters.
const KIND_ORDER = [
    "normal",
    "effect",
    "ritual",
    "normal_pendulum",
    "effect_pendulum",
    "ritual_pendulum",
    "spell",
    "trap",
    "fusion",
    "fusion_pendulum",
    "synchro",
    "synchro_pendulum",
    "xyz",
    "xyz_pendulum",
    "link",
];

function kindRank(card) {
    const rank = KIND_ORDER.indexOf(card.frameType);
    return rank === -1 ? KIND_ORDER.length : rank;
}

/** Level, Rank or Link rating (spells and traps have none). */
const stars = (card) => card.level ?? card.linkval ?? 0;

function compareCards(a, b) {
    return (
        kindRank(a) - kindRank(b) ||
        stars(b) - stars(a) ||
        a.name.localeCompare(b.name) ||
        String(a.id).localeCompare(String(b.id))
    );
}

export const sortCards = (cards) => [...cards].sort(compareCards);

export const sortDeck = (deck) => Object.fromEntries(ZONES.map((zone) => [zone, sortCards(deck[zone])]));
