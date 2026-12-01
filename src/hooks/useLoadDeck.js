import { useCallback, useState } from "react";
import { toast } from "react-toastify";
import { loadDeckFromIds } from "../lib/api.js";
import { useDecksContext } from "../contexts/DecksContext.jsx";

/** Fetches the cards of a deck given as { main, extra, side } ids and loads it. */
export function useLoadDeck() {
    const { setDeck } = useDecksContext();
    const [loading, setLoading] = useState(false);

    const loadDeck = useCallback(
        async (deckIds) => {
            setLoading(true);
            try {
                const { deck, missing } = await loadDeckFromIds(deckIds);
                setDeck(deck);
                if (missing.length > 0) {
                    toast.warn(`${missing.length} card(s) not found and skipped.`);
                }
                return true;
            } catch {
                toast.error("Failed to fetch card data.");
                return false;
            } finally {
                setLoading(false);
            }
        },
        [setDeck]
    );

    return { loadDeck, loading };
}
