// Keeps decks in the browser (localStorage). Decks are stored as card ids;
// the card data lives once in a shared cache so a deck opens without
// waiting for the API.
import { ZONES } from "./deckRules.js";

const KEYS = { current: "ydb:current", decks: "ydb:decks", cards: "ydb:cards" };

const toIds = (deck) => Object.fromEntries(ZONES.map((zone) => [zone, deck[zone].map((card) => card.id)]));

function newId() {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function browserStorage() {
    try {
        return globalThis.localStorage; // throws when site data is blocked
    } catch {
        return undefined;
    }
}

export function createDeckStore(storage = browserStorage()) {
    function read(key, fallback) {
        try {
            const raw = storage?.getItem(key);
            return raw == null ? fallback : JSON.parse(raw);
        } catch {
            return fallback;
        }
    }

    function write(key, value) {
        try {
            storage?.setItem(key, JSON.stringify(value));
            return true;
        } catch {
            return false; // private mode, quota exceeded, blocked storage
        }
    }

    /** Rewrites the card cache keeping only cards used by some deck. */
    function updateCardCache(newCards = []) {
        const cache = read(KEYS.cards, {});
        newCards.forEach((card) => (cache[card.id] = card));
        const current = read(KEYS.current, null);
        const used = new Set(
            [current, ...read(KEYS.decks, [])]
                .filter(Boolean)
                .flatMap((saved) => ZONES.flatMap((zone) => saved[zone] ?? []))
                .map(String)
        );
        const pruned = Object.fromEntries(Object.entries(cache).filter(([id]) => used.has(id)));
        write(KEYS.cards, pruned);
    }

    /**
     * Turns stored ids back into cards. `missing` lists ids with no cached
     * data; `ids` keeps the original lists to fetch the deck again.
     */
    function resolve({ main, extra, side, ...info }) {
        const cache = read(KEYS.cards, {});
        const ids = { main: main ?? [], extra: extra ?? [], side: side ?? [] };
        const deck = {};
        const missing = {};
        for (const zone of ZONES) {
            deck[zone] = ids[zone].map((id) => cache[id]).filter(Boolean);
            missing[zone] = ids[zone].filter((id) => !cache[id]);
        }
        return { ...info, ids, deck, missing };
    }

    const allCards = (deck) => ZONES.flatMap((zone) => deck[zone]);

    return {
        saveCurrent({ name, savedId, format, deck }) {
            write(KEYS.current, { name, savedId, format, ...toIds(deck) });
            updateCardCache(allCards(deck));
        },

        loadCurrent() {
            const saved = read(KEYS.current, null);
            if (!saved || typeof saved !== "object") return null;
            return resolve(saved);
        },

        listDecks() {
            const decks = read(KEYS.decks, []);
            return Array.isArray(decks) ? [...decks].sort((a, b) => b.updatedAt - a.updatedAt) : [];
        },

        saveDeck({ id, name, format, deck }) {
            const decks = read(KEYS.decks, []).filter((saved) => saved.id !== id);
            const saved = { id: id ?? newId(), name, format, updatedAt: Date.now(), ...toIds(deck) };
            // Distinct timestamps keep the newest-first order stable.
            const newest = Math.max(0, ...decks.map((d) => d.updatedAt));
            if (saved.updatedAt <= newest) saved.updatedAt = newest + 1;
            write(KEYS.decks, [...decks, saved]);
            updateCardCache(allCards(deck));
            return saved;
        },

        getDeck(id) {
            const saved = read(KEYS.decks, []).find((deck) => deck.id === id);
            return saved ? resolve(saved) : null;
        },

        deleteDeck(id) {
            write(KEYS.decks, read(KEYS.decks, []).filter((deck) => deck.id !== id));
            updateCardCache();
        },
    };
}

export const deckStore = createDeckStore();
