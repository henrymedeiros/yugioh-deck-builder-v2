import React from "react";
import DeckZone from "./DeckZone.jsx";
import DeckStatus from "./DeckStatus.jsx";
import { useDecksContext } from "../contexts/DecksContext.jsx";
import { useDeckFiles } from "../hooks/useDeckFiles.js";
import { useI18n } from "../i18n/useI18n.js";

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

// Deck column width per pixel of card height. Cards are 421 x 614: 4 rows of 10
// plus the Extra and Side rows are 0.875 widths tall; 5 rows of 12 (over 40
// cards) plus those rows are 0.899.
const WIDTH_PER_HEIGHT = { regular: 1 / 0.875059, large: 1 / 0.899367 };

function Decks() {
    const { deck } = useDecksContext();
    const ratio = deck.main.length > 40 ? WIDTH_PER_HEIGHT.large : WIDTH_PER_HEIGHT.regular;
    const isEmpty = deck.main.length + deck.extra.length + deck.side.length === 0;
    return (
        <main id="deck-panel" className="decks" style={{ "--deck-ratio": ratio }}>
            <DeckStatus />
            <DeckZone zone="main" overlay={isEmpty && <EmptyDeck />} />
            <DeckZone zone="extra" />
            <DeckZone zone="side" />
        </main>
    );
}

export default Decks;
