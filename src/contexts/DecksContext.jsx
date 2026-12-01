import React, { createContext, useCallback, useContext, useMemo, useReducer, useRef, useState } from "react";
import { toast } from "react-toastify";
import { deckReducer } from "../lib/deckReducer.js";
import { checkAdd, checkMove, emptyDeck, zoneFor } from "../lib/deckRules.js";
import { validateForFormat } from "../lib/banlist.js";
import { useFormat } from "./FormatContext.jsx";
import { announce } from "../utils/announce.js";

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

    const addCard = useCallback((card, zone = zoneFor(card), toIndex) => {
        const result = checkAdd(deckRef.current, card, zone);
        if (!result.ok) {
            toast(rejectionMessage(result.reason, card, zone));
            return false;
        }
        dispatch({ type: "add", card, zone, toIndex });
        announce(`${card.name} added to ${ZONE_NAMES[zone]}.`);
        return true;
    }, []);

    const moveCard = useCallback((from, index, to, toIndex) => {
        const result = checkMove(deckRef.current, from, index, to);
        if (!result.ok) {
            toast(rejectionMessage(result.reason, deckRef.current[from][index], to));
            return false;
        }
        const card = deckRef.current[from][index];
        dispatch({ type: "move", from, index, to, toIndex });
        if (from === to) announce(`${card.name} moved to position ${(toIndex ?? deckRef.current[to].length - 1) + 1}.`);
        else announce(`${card.name} moved to ${ZONE_NAMES[to]}.`);
        return true;
    }, []);

    const removeCard = useCallback((zone, index) => {
        const card = deckRef.current[zone][index];
        if (!card) return;
        dispatch({ type: "remove", zone, index });
        announce(`${card.name} removed from ${ZONE_NAMES[zone]}.`);
    }, []);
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
