import React, { useState } from "react";
import DeckZone from "./DeckZone.jsx";
import DeckStatus from "./DeckStatus.jsx";
import DeckStats from "./DeckStats.jsx";
import { useDecksContext } from "../contexts/DecksContext.jsx";
import { useI18n } from "../i18n/useI18n.js";
import { ZONE_LIMITS } from "../lib/deckRules.js";
import { getDrag } from "../utils/dragState.js";

const TABS = ["extra", "side"];

/** Extra and Side Deck share one area so the main deck can use the full height. */
function ZoneTabs({ active, onChange }) {
    const { deck } = useDecksContext();
    const { t } = useI18n();
    return (
        <div className="area-title zone-tabs">
            <div className="flex h-full">
                {TABS.map((zone) => (
                    <button
                        key={zone}
                        type="button"
                        className="zone-tab"
                        aria-pressed={zone === active}
                        onClick={() => onChange(zone)}
                        // Hovering a tab while dragging opens it, so cards can be dropped there.
                        onDragEnter={() => getDrag() && onChange(zone)}
                    >
                        {t(`zone.${zone}`)} [{deck[zone].length}/{ZONE_LIMITS[zone].max}]
                    </button>
                ))}
            </div>
            <DeckStats deck={deck[active]} />
        </div>
    );
}

// Deck column width per pixel of card height: 4 rows of 10 cards plus one Extra/Side
// row is 0.729 widths tall; 5 rows of 12 (over 40 cards) plus that row is 0.754.
const WIDTH_PER_HEIGHT = { regular: 1 / 0.729216, large: 1 / 0.753523 };

function Decks() {
    const { deck } = useDecksContext();
    const [tab, setTab] = useState("extra");
    const ratio = deck.main.length > 40 ? WIDTH_PER_HEIGHT.large : WIDTH_PER_HEIGHT.regular;
    return (
        <div className="decks" style={{ "--deck-ratio": ratio }}>
            <DeckStatus />
            <DeckZone zone="main" />
            <DeckZone zone={tab} header={<ZoneTabs active={tab} onChange={setTab} />} />
        </div>
    );
}

export default Decks;
