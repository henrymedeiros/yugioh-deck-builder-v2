import React, { useState } from "react";
import Card from "./Card.jsx";
import DeckStats, { DeckBar, ZoneCount } from "./DeckStats.jsx";
import { useDecksContext } from "../contexts/DecksContext.jsx";
import { useI18n } from "../i18n/useI18n.js";
import { useSelectedCardContext } from "../contexts/SelectedCardContext.jsx";
import { useRovingFocus } from "../hooks/useRovingFocus.js";
import { checkMove, ZONE_LIMITS, zoneFor } from "../lib/deckRules.js";
import { checkAddInFormat } from "../lib/banlist.js";
import { endDrag, getDrag, startDrag } from "../utils/dragState.js";
import { cardLabel } from "../utils/cardLabel.js";
import { useFormat } from "../contexts/FormatContext.jsx";
import { DEAL_DURATION, dealOffset, dealStagger } from "../lib/deal.js";

// Card image proportions (width / height).
const CARD_W = 421;
const CARD_H = 614;
// Cards in a row of the Extra/Side area before they start to overlap.
const ROW_FIT = 10;

// Grid size per zone. The main deck grows from 10x4 (40 cards) to 12x5 (60).
function gridFor(zone, count) {
    if (zone !== "main") return { columns: 15, rows: 1 };
    return count > 40 ? { columns: 12, rows: 5 } : { columns: 10, rows: 4 };
}

/**
 * Cards fill the width with no gaps. The main deck is a grid; Extra and Side are
 * one row of main-sized cards that overlap once more than ROW_FIT are in it.
 * The aspect ratio keeps the area's height even while it's empty.
 */
function gridStyle(singleRow, columns, rows, count) {
    if (!singleRow) {
        return {
            gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
            aspectRatio: `${columns * CARD_W} / ${rows * CARD_H}`,
        };
    }
    const overlap = count > ROW_FIT ? `calc((100% - 100% / ${ROW_FIT}) / ${count - 1} - 100% / ${ROW_FIT})` : "0px";
    return { "--row-card-w": `${100 / ROW_FIT}%`, "--overlap": overlap, aspectRatio: `${ROW_FIT * CARD_W} / ${CARD_H}` };
}

/** Where a card moved with S / right-click goes: to the side deck and back. */
const swapZone = (zone, card) => (zone === "side" ? zoneFor(card) : "side");

/** Empty positions drawn as hairline slots: up to 40 (or 60) in the Main Deck, 10 in a row. */
function slotCount(count, columns, rows) {
    if (rows === 1) return Math.max(0, ROW_FIT - count);
    return Math.max(0, columns * rows - count);
}

/**
 * `header` replaces the zone's title (used by the Extra/Side tabs).
 * `overlay` is drawn centered over the cards (the empty deck message).
 */
export default function DeckZone({ zone, header, overlay }) {
    const { deck, addCard, removeCard, moveCard, dealing } = useDecksContext();
    const { setSelectedCard } = useSelectedCardContext();
    const { format } = useFormat();
    const { t } = useI18n();
    const zoneName = t(`zone.${zone}`);
    const cards = deck[zone];
    const { columns, rows } = gridFor(zone, cards.length);
    const roving = useRovingFocus(cards.length, columns);
    const singleRow = rows === 1;
    // Drop feedback: null, or { valid, index } where index is the card the drop goes before.
    const [drop, setDrop] = useState(null);

    function canDrop(drag) {
        if (drag.source === "search") return checkAddInFormat(deck, drag.card, zone, format).ok;
        return checkMove(deck, drag.zone, drag.index, zone).ok;
    }

    function onDragOver(e) {
        const drag = getDrag();
        if (!drag) return;
        e.preventDefault(); // always accept, so an invalid drop can explain why
        const target = e.target.closest("[data-index]");
        const index = target ? Number(target.dataset.index) : null;
        e.dataTransfer.dropEffect = drag.source === "search" ? "copy" : "move";
        const valid = canDrop(drag);
        if (drop?.valid !== valid || drop?.index !== index) setDrop({ valid, index });
    }

    function onDrop(e) {
        e.preventDefault();
        const drag = getDrag();
        const index = drop?.index ?? null;
        setDrop(null);
        endDrag();
        if (!drag) return;
        if (drag.source === "search") {
            addCard(drag.card, zone, index ?? undefined);
            return;
        }
        let toIndex = index ?? (drag.zone === zone ? cards.length - 1 : cards.length);
        // Dropping before a later card of the same zone: removing the card shifts it.
        if (drag.zone === zone && index != null && drag.index < index) toIndex = index - 1;
        moveCard(drag.zone, drag.index, zone, toIndex);
    }

    function onKeyDown(e, index, card) {
        if (roving.handleArrowKeys(e, index)) return;
        const key = e.key.toLowerCase();
        if (["enter", " ", "delete", "backspace"].includes(key)) {
            e.preventDefault();
            roving.focusAfterRender(index);
            removeCard(zone, index);
        } else if (key === "s") {
            e.preventDefault();
            roving.focusAfterRender(index);
            moveCard(zone, index, swapZone(zone, card));
        } else if (e.altKey && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
            e.preventDefault();
            const to = index + (e.key === "ArrowLeft" ? -1 : 1);
            if (to < 0 || to >= cards.length) return;
            roving.focusAfterRender(to);
            moveCard(zone, index, zone, to);
        }
    }

    const dropClass = drop ? (drop.valid ? "drop-ok" : "drop-invalid") : "";

    // Dealing: each card starts at the middle of the Main Deck (where the demo
    // button was) and slides to its place, one after another.
    const stagger = dealing ? dealStagger(deck.main.length + deck.extra.length + deck.side.length) : 0;
    const offset = dealing ? dealOffset(deck, zone) : 0;
    const mainRows = gridFor("main", deck.main.length).rows;
    function dealStyle(index) {
        if (!dealing) return undefined;
        const col = singleRow ? Math.min(index, ROW_FIT - 1) : index % columns;
        const row = singleRow ? 0 : Math.floor(index / columns);
        const origin = singleRow ? { col: (ROW_FIT - 1) / 2, row: -(mainRows / 2 + 1) } : { col: (columns - 1) / 2, row: (rows - 1) / 2 };
        return {
            "--deal-x": `${(origin.col - col) * 100}%`,
            "--deal-y": `${(origin.row - row) * 100}%`,
            "--deal-r": `${index % 2 ? 7 : -7}deg`,
            "--deal-delay": `${Math.round((offset + index) * stagger)}ms`,
            "--deal-duration": `${DEAL_DURATION}ms`,
        };
    }

    return (
        <section
            id={`${zone}-deck`}
            className={`deck-zone ${dropClass}`}
            aria-label={zoneName}
            onDragOver={onDragOver}
            onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) setDrop(null);
            }}
            onDrop={onDrop}
        >
            {header ?? (
                <>
                    <div className="zone-head">
                        <h2 className="zone-title">{zoneName}</h2>
                        <ZoneCount count={cards.length} max={ZONE_LIMITS[zone].max} />
                        <DeckStats deck={cards} zone={zone} />
                    </div>
                    {zone === "main" && <DeckBar deck={cards} />}
                </>
            )}
            <div className="deck-grid-wrap">
                <div
                    className={`deck-grid ${singleRow ? "deck-grid--row" : ""} ${dealing ? "is-dealing" : ""}`}
                    role="list"
                    aria-describedby="deck-card-help"
                    style={{ ...gridStyle(singleRow, columns, rows, cards.length), "--slot-cols": singleRow ? ROW_FIT : columns, "--slot-rows": rows }}
                >
                    {cards.map((card, index) => (
                        <div
                            key={`${card.id}-${index}`}
                            role="listitem"
                            className={`card ${drop?.index === index ? "drop-before" : ""}`}
                            data-index={index}
                            style={dealStyle(index)}
                            draggable
                            aria-label={t("deck.cardLabel", { card: cardLabel(card, format, t), position: index + 1, total: cards.length })}
                            aria-describedby="deck-card-help"
                            title={t("deck.cardTitle")}
                            {...roving.itemProps(index, () => setSelectedCard(card))}
                            onKeyDown={(e) => onKeyDown(e, index, card)}
                            onClick={() => removeCard(zone, index)}
                            onContextMenu={(e) => {
                                e.preventDefault();
                                moveCard(zone, index, swapZone(zone, card));
                            }}
                            onMouseOver={() => setSelectedCard(card)}
                            onDragStart={(e) => {
                                startDrag({ source: "deck", zone, index, card });
                                e.dataTransfer.effectAllowed = "move";
                                e.dataTransfer.setData("text/plain", card.name);
                            }}
                            onDragEnd={endDrag}
                        >
                            <Card cardData={card} />
                        </div>
                    ))}
                    {Array.from({ length: slotCount(cards.length, columns, rows) }, (_, i) => (
                        <div key={`slot-${i}`} className="slot" aria-hidden="true" />
                    ))}
                </div>
                {overlay && <div className="deck-overlay">{overlay}</div>}
            </div>
        </section>
    );
}
