// Ways to share a deck as text: ydke:// (used by EDOPro, YGO Omega and
// YGOPRODeck) and a plain card list.
import { ZONES } from "./deckRules.js";
import { parseYdk } from "./ydk.js";

const PREFIX = "ydke://";

function idsToBase64(ids) {
    const view = new DataView(new ArrayBuffer(ids.length * 4));
    ids.forEach((id, i) => view.setUint32(i * 4, Number(id), true));
    let binary = "";
    new Uint8Array(view.buffer).forEach((byte) => (binary += String.fromCharCode(byte)));
    return btoa(binary);
}

function base64ToIds(text) {
    const binary = atob(text);
    if (binary.length % 4 !== 0) throw new Error("Not a list of passcodes");
    const view = new DataView(Uint8Array.from(binary, (char) => char.charCodeAt(0)).buffer);
    return Array.from({ length: binary.length / 4 }, (_, i) => view.getUint32(i * 4, true));
}

/** { main, extra, side } ids -> "ydke://main!extra!side!" */
export function encodeYdke(ids) {
    return PREFIX + ZONES.map((zone) => idsToBase64(ids[zone] ?? [])).join("!") + "!";
}

/** "ydke://..." -> { main, extra, side } ids as numbers, or null if invalid. */
export function decodeYdke(text) {
    const value = String(text).trim();
    if (!value.startsWith(PREFIX)) return null;
    const parts = value.slice(PREFIX.length).split("!");
    if (parts.length < 3) return null;
    try {
        const [main, extra, side] = parts.slice(0, 3).map(base64ToIds);
        return { main, extra, side };
    } catch {
        return null;
    }
}

/** Reads a deck pasted as ydke:// or as .ydk text; ids as strings. */
export function parseDeckText(text) {
    const ydke = decodeYdke(text);
    if (ydke) return Object.fromEntries(ZONES.map((zone) => [zone, ydke[zone].map(String)]));
    return parseYdk(text);
}

const ZONE_TITLES = { main: "Main Deck", extra: "Extra Deck", side: "Side Deck" };

/** Human readable list: "3x Ash Blossom & Joyous Spring" per card. */
export function toTextList(deck, name = "") {
    const sections = ZONES.filter((zone) => deck[zone].length > 0).map((zone) => {
        const counts = new Map();
        deck[zone].forEach((card) => counts.set(card.name, (counts.get(card.name) ?? 0) + 1));
        const lines = [...counts].map(([cardName, count]) => `${count}x ${cardName}`);
        return [`${ZONE_TITLES[zone]} (${deck[zone].length})`, ...lines].join("\n");
    });
    return [name.trim(), ...sections].filter(Boolean).join("\n\n");
}

/** Link that opens the deck in this app. The deck goes in the hash, away from the search params. */
export function shareUrl(ids, name, base = window.location.origin + window.location.pathname) {
    const params = new URLSearchParams({ deck: encodeYdke(ids).slice(PREFIX.length) });
    if (name.trim()) params.set("name", name.trim());
    return `${base}#${params}`;
}

/** Reads a deck from a share link hash; null when the hash has no deck. */
export function readShareHash(hash) {
    const params = new URLSearchParams(String(hash).replace(/^#/, ""));
    const deck = params.get("deck");
    if (!deck) return null;
    const ids = parseDeckText(PREFIX + deck);
    return ids ? { ids, name: params.get("name") ?? "" } : null;
}
