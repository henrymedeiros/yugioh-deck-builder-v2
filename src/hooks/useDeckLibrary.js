import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { useDecksContext } from "../contexts/DecksContext.jsx";
import { useFormat } from "../contexts/FormatContext.jsx";
import { DEFAULT_FORMAT, FORMATS } from "../lib/banlist.js";
import { ZONES } from "../lib/deckRules.js";
import { deckStore } from "../lib/storage.js";
import { useLoadDeck } from "./useLoadDeck.js";

const hasMissing = (missing) => ZONES.some((zone) => missing[zone].length > 0);
const validFormat = (format) => (format in FORMATS ? format : DEFAULT_FORMAT);
const idsOf = (deck) => ZONES.map((zone) => deck[zone].map((card) => card.id).join(",")).join("|");

/** Saved decks: save, open, delete, start a new deck. */
export function useDeckLibrary() {
    const { deck, deckInfo, setDeckInfo, setDeck, clearDeck } = useDecksContext();
    const { format, setFormat } = useFormat();
    const { loadDeck } = useLoadDeck();
    const [decks, setDecks] = useState(() => deckStore.listDecks());

    const refresh = () => setDecks(deckStore.listDecks());

    /** True when the deck on screen differs from its saved copy. */
    const hasUnsavedChanges = useCallback(() => {
        const total = ZONES.reduce((sum, zone) => sum + deck[zone].length, 0);
        if (!deckInfo.savedId) return total > 0;
        const saved = deckStore.getDeck(deckInfo.savedId);
        return !saved || idsOf(saved.deck) !== idsOf(deck) || saved.name !== deckInfo.name;
    }, [deck, deckInfo]);

    function save({ asNew = false } = {}) {
        const name = deckInfo.name.trim() || "Untitled deck";
        const saved = deckStore.saveDeck({ id: asNew ? undefined : deckInfo.savedId ?? undefined, name, format, deck });
        setDeckInfo({ name, savedId: saved.id });
        refresh();
        toast.success(`"${name}" saved.`);
    }

    function confirmDiscard() {
        return !hasUnsavedChanges() || window.confirm("Discard the unsaved changes of the current deck?");
    }

    function open(id) {
        const saved = deckStore.getDeck(id);
        if (!saved || !confirmDiscard()) return false;
        setFormat(validFormat(saved.format));
        setDeckInfo({ name: saved.name, savedId: saved.id });
        if (hasMissing(saved.missing)) loadDeck(saved.ids);
        else setDeck(saved.deck);
        return true;
    }

    function remove(id) {
        const saved = decks.find((d) => d.id === id);
        if (!saved || !window.confirm(`Delete "${saved.name}"? This can't be undone.`)) return;
        deckStore.deleteDeck(id);
        if (deckInfo.savedId === id) setDeckInfo((info) => ({ ...info, savedId: null }));
        refresh();
    }

    function startNew() {
        if (!confirmDiscard()) return;
        clearDeck();
        setDeckInfo({ name: "", savedId: null });
    }

    return { decks, refresh, save, open, remove, startNew, confirmDiscard };
}

/** Restores the deck being edited on load and saves it while it changes. */
export function useAutosave() {
    const { deck, deckInfo, setDeckInfo, setDeck } = useDecksContext();
    const { format, setFormat } = useFormat();
    const { loadDeck } = useLoadDeck();
    const started = useRef(false);
    const restored = useRef(false);

    useEffect(() => {
        if (started.current) return;
        started.current = true;
        const current = deckStore.loadCurrent();
        if (!current) {
            restored.current = true;
            return;
        }
        setFormat(validFormat(current.format));
        setDeckInfo({ name: current.name ?? "", savedId: current.savedId ?? null });
        if (hasMissing(current.missing)) {
            // Card data not cached: fetch it before autosave can overwrite the ids.
            loadDeck(current.ids).finally(() => (restored.current = true));
        } else {
            setDeck(current.deck);
            restored.current = true;
        }
    }, [loadDeck, setDeck, setDeckInfo, setFormat]);

    useEffect(() => {
        if (!restored.current) return;
        const timeout = setTimeout(() => deckStore.saveCurrent({ ...deckInfo, format, deck }), 300);
        return () => clearTimeout(timeout);
    }, [deck, deckInfo, format]);
}
