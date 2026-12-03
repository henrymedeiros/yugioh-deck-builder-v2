import React, { useState } from "react";
import DeckZone from "./DeckZone.jsx";
import DeckStatus from "./DeckStatus.jsx";
import DeckStats, { ZoneCount } from "./DeckStats.jsx";
import { useDecksContext } from "../contexts/DecksContext.jsx";
import { useDeckFiles } from "../hooks/useDeckFiles.js";
import { useI18n } from "../i18n/useI18n.js";
import { ZONE_LIMITS } from "../lib/deckRules.js";
import { getDrag } from "../utils/dragState.js";

const TABS = ["extra", "side"];

/** Extra and Side Deck share one area so the main deck can use the full height. */
function ZoneTabs({ active, onChange }) {
    const { deck } = useDecksContext();
    const { t } = useI18n();
    return (
        <div className="zone-tabs">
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
                    {t(`zone.${zone}`)} <ZoneCount count={deck[zone].length} max={ZONE_LIMITS[zone].max} />
                </button>
            ))}
            <DeckStats deck={deck[active]} zone={active} />
        </div>
    );
}

/** Shown over the empty Main Deck slots. */
function EmptyDeck() {
    const { t } = useI18n();
    const files = useDeckFiles();
    return (
        <div className="empty-deck">
            <h3>{t("empty.title")}</h3>
            <p>{t("empty.body")}</p>
            <div className="empty-deck-actions">
                <button className="btn btn-primary" onClick={files.importYdk} disabled={files.loading}>
                    {t("file.importYdk")}
                </button>
                <button className="btn btn-outline" onClick={files.loadDemoDeck} disabled={files.loading}>
                    {t("tools.demo")}
                </button>
            </div>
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
    const isEmpty = deck.main.length + deck.extra.length + deck.side.length === 0;
    return (
        <main className="decks" style={{ "--deck-ratio": ratio }}>
            <DeckStatus />
            <DeckZone zone="main" overlay={isEmpty && <EmptyDeck />} />
            <DeckZone zone={tab} header={<ZoneTabs active={tab} onChange={setTab} />} />
        </main>
    );
}

export default Decks;
