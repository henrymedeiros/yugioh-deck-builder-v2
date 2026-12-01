import React from "react";
import AreaTitle from "./AreaTitle.jsx";
import Card from "./Card.jsx";
import DeckStats from "./DeckStats.jsx";
import { useDecksContext, ZONE_NAMES } from "../contexts/DecksContext.jsx";
import { useSelectedCardContext } from "../contexts/SelectedCardContext.jsx";
import { ZONE_LIMITS, zoneFor } from "../lib/deckRules.js";

// Grid size per zone. The main deck grows from 10x4 (40 cards) to 12x5 (60).
function gridFor(zone, count) {
    if (zone !== "main") return { columns: 15, rows: 1 };
    return count > 40 ? { columns: 12, rows: 5 } : { columns: 10, rows: 4 };
}

export default function DeckZone({ zone }) {
    const { deck, removeCard, moveCard } = useDecksContext();
    const { setSelectedCard } = useSelectedCardContext();
    const cards = deck[zone];
    const { columns, rows } = gridFor(zone, cards.length);

    return (
        <section id={`${zone}-deck`} className="area deck-zone" aria-label={ZONE_NAMES[zone]}>
            <AreaTitle
                title={ZONE_NAMES[zone]}
                areaCardCount={`${cards.length}/${ZONE_LIMITS[zone].max}`}
            >
                <DeckStats deck={cards} />
            </AreaTitle>
            <div
                className="deck-grid"
                style={{
                    gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
                    gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
                }}
            >
                {cards.map((card, index) => (
                    <div
                        className="card"
                        title="Click: remove · Right-click: move to/from Side Deck"
                        onContextMenu={(e) => {
                            e.preventDefault();
                            moveCard(zone, index, zone === "side" ? zoneFor(card) : "side");
                        }}
                        onMouseOver={() => setSelectedCard(card)}
                        key={`${card.id}-${index}`}
                    >
                        <Card cardData={card} index={index} onClick={() => removeCard(zone, index)} />
                    </div>
                ))}
            </div>
        </section>
    );
}
