import React from "react";
import DeckZone from "./DeckZone.jsx";
import DeckStatus from "./DeckStatus.jsx";

function Decks() {
    return (
        <div className="decks">
            <DeckStatus />
            <DeckZone zone="main" />
            <DeckZone zone="extra" />
        </div>
    );
}

export default Decks;
