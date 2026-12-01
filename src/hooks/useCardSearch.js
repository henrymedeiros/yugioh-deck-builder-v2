import { useCallback, useEffect, useRef, useState } from "react";
import { searchCards } from "../lib/api.js";

const IDLE = { cards: [], nextOffset: null, total: null, status: "idle" };

/**
 * Runs a card search for `query` (filters as a query string) and pages
 * through the results. Responses that arrive after the query changed are
 * dropped, so results never mix two searches.
 */
export function useCardSearch(query) {
    const [state, setState] = useState(IDLE);
    const requestId = useRef(0);

    useEffect(() => {
        const id = ++requestId.current;
        if (!query) {
            setState(IDLE);
            return;
        }
        setState((prev) => ({ ...prev, status: "loading" }));
        searchCards(query, 0)
            .then((page) => {
                if (id === requestId.current) setState({ ...page, status: "done" });
            })
            .catch(() => {
                if (id === requestId.current) setState({ ...IDLE, status: "error" });
            });
    }, [query]);

    const loadMore = useCallback(() => {
        if (state.status !== "done" || state.nextOffset == null) return;
        const id = requestId.current;
        setState((prev) => ({ ...prev, status: "loadingMore" }));
        searchCards(query, state.nextOffset)
            .then((page) => {
                if (id !== requestId.current) return;
                setState((prev) => {
                    const known = new Set(prev.cards.map((card) => card.id));
                    const fresh = page.cards.filter((card) => !known.has(card.id));
                    return { ...page, cards: [...prev.cards, ...fresh], status: "done" };
                });
            })
            .catch(() => {
                if (id === requestId.current) setState((prev) => ({ ...prev, status: "done", nextOffset: null }));
            });
    }, [query, state.status, state.nextOffset]);

    return { ...state, loadMore };
}
