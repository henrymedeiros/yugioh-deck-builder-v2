import React, { useEffect, useMemo, useState, useRef } from "react";
import Card from "./Card.jsx";
import { useSelectedCardContext } from "../contexts/SelectedCardContext.jsx";
import { useSearchContext } from "../contexts/SearchContext.jsx";
import { useDecksContext } from "../contexts/DecksContext.jsx";

import { toCard } from "../lib/cards.js";
import { useSearchParams } from "react-router-dom";
import { MoonLoader } from "react-spinners";

export default function CardsList() {
    const { addCard } = useDecksContext();
    const { setSelectedCard } = useSelectedCardContext();
    const { search } = useSearchContext();
    const [searchParams, setSearchParams] = useSearchParams({});
    const cardsListRef = useRef(null);
    const triggerRef = useRef(null);
    const [isIntersecting, setIntersecting] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                setIntersecting(entry.isIntersecting);
            },
            { rootMargin: "100px" }
        );

        if (triggerRef.current) {
            observer.observe(triggerRef.current);
        }
        return () => {
            if (triggerRef.current) observer.unobserve(triggerRef.current);
        };
    }, [
        search.searchResults,
        search.loadingSearch,
        search.searchResultsMetaData,
    ]);

    useEffect(() => {
        if (
            isIntersecting &&
            !search.loadingSearch &&
            search.searchResultsMetaData &&
            search.searchResultsMetaData.next_page_offset
        ) {
            setSearchParams((prev) => {
                prev.set(
                    "offset",
                    search.searchResultsMetaData.next_page_offset
                );
                return prev;
            });
        }
    }, [isIntersecting, setSearchParams]);

    const cards = useMemo(
        () => (search.searchError ? [] : search.searchResults.map(toCard)),
        [search.searchResults, search.searchError]
    );

    return (
        <div className="CardsList">
            <div ref={cardsListRef} className="h-full overflow-y-auto">
                {search.searchResults.length === 0 ? (
                    <div className="h-full flex items-center justify-center">
                        <span className="text-center col-span-4 place-self-center">
                            No results. Use filters or search bar to search for
                            a card.
                        </span>
                    </div>
                ) : search.searchError ? (
                    <div className="h-full flex items-center justify-center">
                        <span className="text-center">
                            {search.searchError}
                        </span>
                    </div>
                ) : search.loadingSearch ? (
                    <div className="h-full flex flex-col items-center justify-center">
                        <MoonLoader
                            color="#fff"
                            speedMultiplier={0.75}
                        ></MoonLoader>
                        <strong className="pt-5">Loading...</strong>
                    </div>
                ) : (
                    <div className="grid grid-cols-4 gap-x-1 gap-y-2">
                        {cards.map((card) => (
                            <div
                                key={card.id}
                                onClick={() => addCard(card)}
                                onMouseOver={() => setSelectedCard(card)}
                            >
                                <Card cardData={card} />
                            </div>
                        ))}
                    </div>
                )}
                {search.loadingMore && search.searchResults.length ? (
                    <div className="flex flex-col items-center justify-center my-3">
                        <MoonLoader
                            size={32}
                            color="#fff"
                            speedMultiplier={0.75}
                        ></MoonLoader>
                        <strong className="pt-3 text-xs">Loading more...</strong>
                    </div>
                ) : (
                    <div ref={triggerRef} className="invisible h-1" />
                )}
            </div>
        </div>
    );
}
