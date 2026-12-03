import React, { useEffect, useRef } from "react";
import { MoonLoader } from "react-spinners";
import BanIcon from "./BanIcon.jsx";
import { useSelectedCardContext } from "../contexts/SelectedCardContext.jsx";
import { useSearchContext } from "../contexts/SearchContext.jsx";
import { useDecksContext } from "../contexts/DecksContext.jsx";
import { useRovingFocus } from "../hooks/useRovingFocus.js";
import { endDrag, startDrag } from "../utils/dragState.js";
import { cardLabel } from "../utils/cardLabel.js";
import { useFormat } from "../contexts/FormatContext.jsx";
import { useI18n } from "../i18n/useI18n.js";
import { banStatus } from "../lib/banlist.js";
import { cardKind, cardStats } from "../utils/cardText.js";

function Centered({ children }) {
    return <div className="search-message">{children}</div>;
}

/** One search result: thumbnail, name, kind, ATK/DEF. */
function ResultRow({ card, format }) {
    const status = banStatus(card, format);
    return (
        <>
            <img className="result-thumb" src={card.imgUrl} alt="" loading="lazy" draggable={false} />
            <span className="result-text">
                <span className="result-name">{card.name}</span>
                <span className="result-kind">{cardKind(card)}</span>
            </span>
            <BanIcon status={status} className="result-ban" />
            <span className="result-stats num">{cardStats(card)}</span>
        </>
    );
}

export default function CardsList() {
    const { addCard } = useDecksContext();
    const { setSelectedCard } = useSelectedCardContext();
    const { cards, status, nextOffset, loadMore } = useSearchContext();
    const { format } = useFormat();
    const { t } = useI18n();
    const triggerRef = useRef(null);
    const roving = useRovingFocus(cards.length, 1);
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
            <div className="results" role="list" aria-label={t("search.results")}>
                {cards.map((card, index) => (
                    <div
                        key={card.id}
                        role="listitem"
                        className="search-card result-row"
                        aria-label={cardLabel(card, format, t)}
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
                        <ResultRow card={card} format={format} />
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
