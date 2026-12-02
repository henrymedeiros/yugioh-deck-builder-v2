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

function Decks() {
    const [tab, setTab] = useState("extra");
    return (
        <div className="decks">
            <DeckStatus />
            <DeckZone zone="main" />
            <DeckZone zone={tab} header={<ZoneTabs active={tab} onChange={setTab} />} />
        </div>
    );
}

export default Decks;
