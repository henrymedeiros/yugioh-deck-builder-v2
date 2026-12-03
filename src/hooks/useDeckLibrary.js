import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { useDecksContext } from "../contexts/DecksContext.jsx";
import { useFormat } from "../contexts/FormatContext.jsx";
import { DEFAULT_FORMAT, FORMATS } from "../lib/banlist.js";
import { ZONES } from "../lib/deckRules.js";
import { deckStore } from "../lib/storage.js";
import { readShareHash } from "../lib/share.js";
import { useLoadDeck } from "./useLoadDeck.js";
import { useI18n } from "../i18n/useI18n.js";
import { preloadImages } from "../lib/deal.js";
import { confirmDialog } from "../components/ui/ConfirmDialog.jsx";

const hasMissing = (missing) => ZONES.some((zone) => missing[zone].length > 0);
const validFormat = (format) => (format in FORMATS ? format : DEFAULT_FORMAT);
const sameIds = (a, b) => ZONES.every((zone) => (a[zone] ?? []).join(",") === (b[zone] ?? []).join(","));
const idsOf = (deck) => ZONES.map((zone) => deck[zone].map((card) => card.id).join(",")).join("|");

/** Saved decks: save, open, delete, start a new deck. */
export function useDeckLibrary() {
    const { deck, deckInfo, setDeckInfo, dealDeck, clearDeck } = useDecksContext();
    const { format, setFormat } = useFormat();
    const { loadDeck } = useLoadDeck();
    const { t } = useI18n();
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
        const name = deckInfo.name.trim() || t("nav.untitled");
        const saved = deckStore.saveDeck({ id: asNew ? undefined : deckInfo.savedId ?? undefined, name, format, deck });
        setDeckInfo({ name, savedId: saved.id });
        refresh();
        toast.success(t("library.saved", { name }));
    }

    /** Resolves to true when there is nothing to lose or the user agrees to discard it. */
    async function confirmDiscard() {
        if (!hasUnsavedChanges()) return true;
        return confirmDialog({
            title: t("library.discardTitle"),
            message: t("library.discard"),
            confirmLabel: t("library.discardButton"),
            danger: true,
        });
    }

    async function open(id) {
        const saved = deckStore.getDeck(id);
        if (!saved || !(await confirmDiscard())) return false;
        setFormat(validFormat(saved.format));
        setDeckInfo({ name: saved.name, savedId: saved.id });
        // Opening a deck deals it into the slots, like the demo deck.
        if (hasMissing(saved.missing)) loadDeck(saved.ids, { deal: true });
        else preloadImages(ZONES.flatMap((zone) => saved.deck[zone].map((card) => card.imgUrl))).then(() => dealDeck(saved.deck));
        return true;
    }

    async function remove(id) {
        const saved = decks.find((d) => d.id === id);
        if (!saved) return;
        const confirmed = await confirmDialog({
            title: t("library.deleteTitle"),
            message: t("library.delete", { name: saved.name }),
            confirmLabel: t("library.deleteButton"),
            danger: true,
        });
        if (!confirmed) return;
        deckStore.deleteDeck(id);
        if (deckInfo.savedId === id) setDeckInfo((info) => ({ ...info, savedId: null }));
        refresh();
    }

    async function startNew() {
        if (!(await confirmDiscard())) return;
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
    const { t } = useI18n();
    const started = useRef(false);
    const restored = useRef(false);

    useEffect(() => {
        if (started.current) return;
        started.current = true;
        const current = deckStore.loadCurrent();

        const shared = readShareHash(window.location.hash);
        if (shared) {
            window.history.replaceState(null, "", window.location.pathname + window.location.search);
            keepUnsavedWork(current, t);
            setDeckInfo({ name: shared.name, savedId: null });
            loadDeck(shared.ids).finally(() => (restored.current = true));
            return;
        }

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
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [loadDeck, setDeck, setDeckInfo, setFormat]);

    useEffect(() => {
        if (!restored.current) return;
        const timeout = setTimeout(() => deckStore.saveCurrent({ ...deckInfo, format, deck }), 300);
        return () => clearTimeout(timeout);
    }, [deck, deckInfo, format]);
}

/**
 * Before a share link replaces the deck being edited, saves that deck to
 * My Decks if it has cards that aren't saved there.
 */
function keepUnsavedWork(current, t) {
    if (!current || hasMissing(current.missing)) return;
    const total = ZONES.reduce((sum, zone) => sum + current.ids[zone].length, 0);
    if (total === 0) return;
    const saved = current.savedId && deckStore.getDeck(current.savedId);
    if (saved && sameIds(saved.ids, current.ids)) return;
    const name = `${current.name?.trim() || t("nav.untitled")} ${t("library.autosavedSuffix")}`;
    deckStore.saveDeck({ name, format: validFormat(current.format), deck: current.deck });
    toast.info(t("library.autosaved", { name }));
}
