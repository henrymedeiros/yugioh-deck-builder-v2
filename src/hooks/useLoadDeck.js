import { useCallback, useState } from "react";
import { toast } from "react-toastify";
import { loadDeckFromIds } from "../lib/api.js";
import { preloadImages } from "../lib/deal.js";
import { ZONES } from "../lib/deckRules.js";
import { useDecksContext } from "../contexts/DecksContext.jsx";
import { useI18n } from "../i18n/useI18n.js";

/** Fetches the cards of a deck given as { main, extra, side } ids and loads it. */
export function useLoadDeck() {
    const { setDeck, dealDeck } = useDecksContext();
    const { t } = useI18n();
    const [loading, setLoading] = useState(false);

    const loadDeck = useCallback(
        async (deckIds, { deal = false } = {}) => {
            setLoading(true);
            try {
                const { deck, missing } = await loadDeckFromIds(deckIds);
                if (deal) {
                    await preloadImages(ZONES.flatMap((zone) => deck[zone].map((card) => card.imgUrl)));
                    dealDeck(deck);
                } else {
                    setDeck(deck);
                }
                if (missing.length > 0) toast.warn(t("load.missing", { count: missing.length }));
                return true;
            } catch {
                toast.error(t("load.failed"));
                return false;
            } finally {
                setLoading(false);
            }
        },
        [setDeck, dealDeck, t]
    );

    return { loadDeck, loading };
}
