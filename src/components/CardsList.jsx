import React, { useEffect, useMemo, useRef, useState } from "react";
import { MoonLoader } from "react-spinners";
import Card from "./Card.jsx";
import { useSelectedCardContext } from "../contexts/SelectedCardContext.jsx";
import { useSearchContext } from "../contexts/SearchContext.jsx";
import { useDecksContext } from "../contexts/DecksContext.jsx";
import { useRovingFocus } from "../hooks/useRovingFocus.js";
import { endDrag, startDrag } from "../utils/dragState.js";
import { cardLabel } from "../utils/cardLabel.js";
import { useFormat } from "../contexts/FormatContext.jsx";
import { useI18n } from "../i18n/useI18n.js";

function Centered({ children }) {
    return <div className="search-message">{children}</div>;
}

/** Number of columns the results grid currently has (it changes with the panel width). */
function useGridColumns(ref, fallback, hasGrid) {
    const [columns, setColumns] = useState(fallback);
    useEffect(() => {
        const grid = ref.current;
        if (!grid) return;
        const measure = () => setColumns(getComputedStyle(grid).gridTemplateColumns.split(" ").length || fallback);
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(grid);
        return () => observer.disconnect();
    }, [ref, fallback, hasGrid]);
    return columns;
}

export default function CardsList() {
    const { addCard, deck } = useDecksContext();
    const { setSelectedCard } = useSelectedCardContext();
    const { cards, status, nextOffset, loadMore } = useSearchContext();
    const { format } = useFormat();
    const { t } = useI18n();
    const triggerRef = useRef(null);
    const gridRef = useRef(null);
    const columns = useGridColumns(gridRef, 4, cards.length > 0);
    const roving = useRovingFocus(cards.length, columns);
    // Copies of each card already in the deck, shown on its corner.
    const copies = useMemo(() => {
        const counts = new Map();
        for (const card of [...deck.main, ...deck.extra, ...deck.side]) counts.set(card.name, (counts.get(card.name) ?? 0) + 1);
        return counts;
    }, [deck]);
    const loadMoreRef = useRef(loadMore);
    loadMoreRef.current = loadMore;

    // Loads the next page when the end of the list is visible. The observer is
    // created again after each page, so a list that is still too short to fill
    // the panel keeps loading.
    useEffect(() => {
        const trigger = triggerRef.current;
        if (!trigger || status !== "done" || nextOffset == null) return;
        const observer = new IntersectionObserver(
            ([entry]) => entry.isIntersecting && loadMoreRef.current(),
            { rootMargin: "100px" }
        );
        observer.observe(trigger);
        return () => observer.disconnect();
    }, [status, nextOffset, cards.length]);

    let content;
    if (status === "idle") {
        content = (
            <Centered>
                <p className="search-message-title">{t("search.idleTitle")}</p>
                <p>{t("search.idle")}</p>
            </Centered>
        );
    } else if (status === "loading") {
        content = (
            <Centered>
                <MoonLoader color="#fff" size={28} speedMultiplier={0.75} />
                <p className="search-message-title">{t("search.loading")}</p>
            </Centered>
        );
    } else if (status === "error") {
        content = <Centered>{t("search.error")}</Centered>;
    } else if (cards.length === 0) {
        content = <Centered>{t("search.none")}</Centered>;
    } else {
        content = (
            <div className="results" ref={gridRef} role="list" aria-label={t("search.results")}>
                {cards.map((card, index) => (
                    <div
                        key={card.id}
                        role="listitem"
                        className="search-card"
                        aria-label={
                            copies.get(card.name)
                                ? `${cardLabel(card, format, t)}, ${t("search.inDeck", { count: copies.get(card.name) })}`
                                : cardLabel(card, format, t)
                        }
                        aria-describedby="search-card-help"
                        title={t("search.cardTitle")}
                        draggable
                        {...roving.itemProps(index, () => setSelectedCard(card))}
                        onKeyDown={(e) => {
                            if (roving.handleArrowKeys(e, index)) return;
                            if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                addCard(card);
                            } else if (e.key.toLowerCase() === "s") {
                                e.preventDefault();
                                addCard(card, "side");
                            }
                        }}
                        onClick={() => addCard(card)}
                        onContextMenu={(e) => {
                            e.preventDefault();
                            addCard(card, "side");
                        }}
                        onMouseOver={() => setSelectedCard(card)}
                        onDragStart={(e) => {
                            startDrag({ source: "search", card });
                            e.dataTransfer.effectAllowed = "copy";
                            e.dataTransfer.setData("text/plain", card.name);
                        }}
                        onDragEnd={endDrag}
                    >
                        <Card cardData={card} />
                        {copies.get(card.name) > 0 && (
                            <span className="copies-badge num" aria-hidden="true">
                                {copies.get(card.name)}
                            </span>
                        )}
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className="CardsList">
            <div className="CardsList-scroll">
                {content}
                {status === "loadingMore" && (
                    <div className="search-more">
                        <MoonLoader size={18} color="#fff" speedMultiplier={0.75} />
                        <span>{t("search.loadingMore")}</span>
                    </div>
                )}
                <div ref={triggerRef} className="h-1" aria-hidden="true" />
            </div>
        </div>
    );
}
