import React, { useState } from "react";
import CardsList from "./CardsList";
import Search from "./Search";
import { useDecksContext } from "../contexts/DecksContext.jsx";
import { endDrag, getDrag } from "../utils/dragState.js";

/** Search panel. Deck cards dropped here are removed from the deck. */
function CardsSearch() {
    const { removeCard } = useDecksContext();
    const [isDropTarget, setIsDropTarget] = useState(false);

    return (
        <aside
            id="card-search"
            className={`cardsSearch ${isDropTarget ? "drop-remove" : ""}`}
            onDragOver={(e) => {
                if (getDrag()?.source !== "deck") return;
                e.preventDefault();
                e.dataTransfer.dropEffect = "move";
                setIsDropTarget(true);
            }}
            onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) setIsDropTarget(false);
            }}
            onDrop={(e) => {
                e.preventDefault();
                setIsDropTarget(false);
                const drag = getDrag();
                endDrag();
                if (drag?.source === "deck") removeCard(drag.zone, drag.index);
            }}
        >
            <Search></Search>
            <CardsList></CardsList>
        </aside>
    );
}

export default CardsSearch;
