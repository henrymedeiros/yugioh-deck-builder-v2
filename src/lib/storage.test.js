import { beforeEach, describe, expect, it } from "vitest";
import { createDeckStore } from "./storage.js";
import { emptyDeck } from "./deckRules.js";
import { makeCard } from "./testCards.js";

function memoryStorage() {
    const data = new Map();
    return {
        getItem: (key) => (data.has(key) ? data.get(key) : null),
        setItem: (key, value) => data.set(key, String(value)),
        removeItem: (key) => data.delete(key),
        dump: () => data,
    };
}

describe("deck store", () => {
    let storage, store;
    const ash = makeCard({ id: 1, name: "Ash Blossom" });
    const xyz = makeCard({ id: 2, name: "Some Xyz", frameType: "xyz" });
    const deck = { ...emptyDeck(), main: [ash, ash], extra: [xyz] };

    beforeEach(() => {
        storage = memoryStorage();
        store = createDeckStore(storage);
    });

    it("saves and restores the deck being edited", () => {
        store.saveCurrent({ name: "Ash deck", savedId: null, format: "ocg", deck });
        const restored = createDeckStore(storage).loadCurrent();
        expect(restored.name).toBe("Ash deck");
        expect(restored.format).toBe("ocg");
        expect(restored.deck).toEqual(deck);
        expect(restored.missing).toEqual({ main: [], extra: [], side: [] });
    });

    it("returns null when nothing was saved or the data is corrupted", () => {
        expect(store.loadCurrent()).toBeNull();
        storage.setItem("ydb:current", "{not json");
        expect(store.loadCurrent()).toBeNull();
    });

    it("keeps a library of named decks", () => {
        const saved = store.saveDeck({ name: "First", format: "tcg", deck });
        store.saveDeck({ name: "Second", format: "tcg", deck: emptyDeck() });
        expect(store.listDecks().map((d) => d.name)).toEqual(["Second", "First"]);
        expect(store.getDeck(saved.id).deck).toEqual(deck);
    });

    it("updates a deck saved with the same id instead of duplicating it", () => {
        const saved = store.saveDeck({ name: "First", format: "tcg", deck });
        store.saveDeck({ id: saved.id, name: "Renamed", format: "tcg", deck: emptyDeck() });
        expect(store.listDecks()).toHaveLength(1);
        expect(store.getDeck(saved.id).name).toBe("Renamed");
    });

    it("deletes decks and drops cards no deck uses anymore", () => {
        const saved = store.saveDeck({ name: "First", format: "tcg", deck });
        store.deleteDeck(saved.id);
        expect(store.listDecks()).toEqual([]);
        expect(JSON.parse(storage.getItem("ydb:cards"))).toEqual({});
    });

    it("reports ids whose card data is missing from the cache", () => {
        store.saveCurrent({ name: "", savedId: null, format: "tcg", deck });
        const cards = JSON.parse(storage.getItem("ydb:cards"));
        delete cards[2];
        storage.setItem("ydb:cards", JSON.stringify(cards));
        const restored = store.loadCurrent();
        expect(restored.deck.extra).toEqual([]);
        expect(restored.missing.extra).toEqual([2]);
    });

    it("does not throw when storage is unavailable", () => {
        const broken = {
            getItem: () => {
                throw new Error("blocked");
            },
            setItem: () => {
                throw new Error("blocked");
            },
        };
        const brokenStore = createDeckStore(broken);
        expect(() => brokenStore.saveCurrent({ name: "", savedId: null, format: "tcg", deck })).not.toThrow();
        expect(brokenStore.loadCurrent()).toBeNull();
        expect(brokenStore.listDecks()).toEqual([]);
    });
});
