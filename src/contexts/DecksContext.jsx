import React, { createContext, useCallback, useContext, useMemo, useReducer, useRef, useState } from "react";
import { toast } from "react-toastify";
import { deckReducer } from "../lib/deckReducer.js";
import { checkAdd, checkMove, emptyDeck, zoneFor } from "../lib/deckRules.js";
import { validateForFormat } from "../lib/banlist.js";
import { useFormat } from "./FormatContext.jsx";

const DecksContext = createContext();

export const ZONE_NAMES = { main: "Main Deck", extra: "Extra Deck", side: "Side Deck" };

function rejectionMessage(reason, card, zone) {
    switch (reason) {
        case "wrong-zone":
            return `${card.name} can't go in the ${ZONE_NAMES[zone]}.`;
        case "zone-full":
            return `${ZONE_NAMES[zone]} is full!`;
        case "max-copies":
            return "Cannot have more than 3 copies of a card in a deck!";
        default:
            return "That card can't be moved there.";
    }
}

export function DecksProvider({ children }) {
    const [deck, dispatch] = useReducer(deckReducer, undefined, emptyDeck);
    const { format } = useFormat();
    // Name of the deck and id of its copy in the saved decks library (if any).
    const [deckInfo, setDeckInfo] = useState({ name: "", savedId: null });
    // Latest deck for the checks below, so the callbacks can stay stable.
    const deckRef = useRef(deck);
    deckRef.current = deck;

    const addCard = useCallback((card, zone = zoneFor(card)) => {
        const result = checkAdd(deckRef.current, card, zone);
        if (!result.ok) {
            toast(rejectionMessage(result.reason, card, zone));
            return false;
        }
        dispatch({ type: "add", card, zone });
        return true;
    }, []);

    const moveCard = useCallback((from, index, to, toIndex) => {
        const result = checkMove(deckRef.current, from, index, to);
        if (!result.ok) {
            toast(rejectionMessage(result.reason, deckRef.current[from][index], to));
            return false;
        }
        dispatch({ type: "move", from, index, to, toIndex });
        return true;
    }, []);

    const removeCard = useCallback((zone, index) => dispatch({ type: "remove", zone, index }), []);
    const setDeck = useCallback((newDeck) => dispatch({ type: "set", deck: newDeck }), []);
    const clearDeck = useCallback(() => dispatch({ type: "clear" }), []);

    const issues = useMemo(() => validateForFormat(deck, format), [deck, format]);

    const value = useMemo(
        () => ({ deck, issues, deckInfo, setDeckInfo, addCard, moveCard, removeCard, setDeck, clearDeck }),
        [deck, issues, deckInfo, addCard, moveCard, removeCard, setDeck, clearDeck]
    );
    return <DecksContext.Provider value={value}>{children}</DecksContext.Provider>;
}

export function useDecksContext() {
    const context = useContext(DecksContext);
    if (!context) {
        throw new Error("DecksContext must be used within a DecksProvider");
    }
    return context;
}
