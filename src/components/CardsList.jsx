import React, { useEffect, useRef } from "react";
import { MoonLoader } from "react-spinners";
import Card from "./Card.jsx";
import { useSelectedCardContext } from "../contexts/SelectedCardContext.jsx";
import { useSearchContext } from "../contexts/SearchContext.jsx";
import { useDecksContext } from "../contexts/DecksContext.jsx";
import { useRovingFocus } from "../hooks/useRovingFocus.js";
import { endDrag, startDrag } from "../utils/dragState.js";
import { cardLabel } from "../utils/cardLabel.js";
import { useFormat } from "../contexts/FormatContext.jsx";

function Centered({ children }) {
    return <div className="h-full flex flex-col items-center justify-center text-center">{children}</div>;
}

export default function CardsList() {
    const { addCard } = useDecksContext();
    const { setSelectedCard } = useSelectedCardContext();
    const { cards, status, nextOffset, loadMore } = useSearchContext();
    const { format } = useFormat();
    const triggerRef = useRef(null);
    const roving = useRovingFocus(cards.length, 4);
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
        content = <Centered>No results. Use filters or search bar to search for a card.</Centered>;
    } else if (status === "loading") {
        content = (
            <Centered>
                <MoonLoader color="#fff" speedMultiplier={0.75} />
                <strong className="pt-5">Loading...</strong>
            </Centered>
        );
    } else if (status === "error") {
        content = <Centered>Could not reach the card database. Try again.</Centered>;
    } else if (cards.length === 0) {
        content = <Centered>No card matching your query was found.</Centered>;
    } else {
        content = (
            <div className="grid grid-cols-4 gap-x-1 gap-y-2" role="list" aria-label="Search results">
                {cards.map((card, index) => (
                    <div
                        key={card.id}
                        role="listitem"
                        className="search-card"
                        aria-label={cardLabel(card, format)}
                        aria-describedby="search-card-help"
                        title="Click: add to deck · Right-click: add to Side Deck · Drag to a deck"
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
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className="CardsList">
            <div className="h-full overflow-y-auto">
                {content}
                {status === "loadingMore" && (
                    <div className="flex flex-col items-center justify-center my-3">
                        <MoonLoader size={32} color="#fff" speedMultiplier={0.75} />
                        <strong className="pt-3 text-xs">Loading more...</strong>
                    </div>
                )}
                <div ref={triggerRef} className="h-1" aria-hidden="true" />
            </div>
        </div>
    );
}
