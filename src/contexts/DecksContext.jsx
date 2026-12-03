import React, { createContext, useCallback, useContext, useMemo, useReducer, useRef, useState } from "react";
import { dealTotal } from "../lib/deal.js";
import { toast } from "react-toastify";
import { deckReducer } from "../lib/deckReducer.js";
import { checkMove, emptyDeck, zoneFor } from "../lib/deckRules.js";
import { checkAddInFormat, FORMATS, validateForFormat } from "../lib/banlist.js";
import { useFormat } from "./FormatContext.jsx";
import { announce } from "../utils/announce.js";
import { useI18n } from "../i18n/useI18n.js";

const DecksContext = createContext();

function rejectionMessage(t, result, card, zone, format) {
    const zoneName = t(`zone.${zone}`);
    switch (result.reason) {
        case "banlist":
            return result.limit === 0
                ? t("rule.forbidden", { card: card.name, format: FORMATS[format].label })
                : t("rule.banlistLimit", {
                      card: card.name,
                      status: t(`ban.${result.status}`),
                      format: FORMATS[format].label,
                      limit: result.limit,
                  });
        case "wrong-zone":
            return t("rule.wrongZone", { card: card.name, zone: zoneName });
        case "zone-full":
            return t("rule.zoneFull", { zone: zoneName });
        case "max-copies":
            return t("rule.maxCopies");
        default:
            return t("rule.cantMove");
    }
}

export function DecksProvider({ children }) {
    const [deck, dispatch] = useReducer(deckReducer, undefined, emptyDeck);
    const { format } = useFormat();
    const { t } = useI18n();
    // Latest translator for the stable callbacks below.
    const tRef = useRef(t);
    tRef.current = t;
    // Name of the deck and id of its copy in the saved decks library (if any).
    const [deckInfo, setDeckInfo] = useState({ name: "", savedId: null });
    // Latest deck for the checks below, so the callbacks can stay stable.
    const deckRef = useRef(deck);
    deckRef.current = deck;
    const formatRef = useRef(format);
    formatRef.current = format;

    const addCard = useCallback((card, zone = zoneFor(card), toIndex) => {
        const result = checkAddInFormat(deckRef.current, card, zone, formatRef.current);
        if (!result.ok) {
            const message = rejectionMessage(tRef.current, result, card, zone, formatRef.current);
            toast.warning(message, { toastId: message });
            return false;
        }
        dispatch({ type: "add", card, zone, toIndex });
        announce(tRef.current("announce.added", { card: card.name, zone: tRef.current(`zone.${zone}`) }));
        return true;
    }, []);

    const moveCard = useCallback((from, index, to, toIndex) => {
        const result = checkMove(deckRef.current, from, index, to);
        if (!result.ok) {
            const message = rejectionMessage(tRef.current, result, deckRef.current[from][index], to, formatRef.current);
            toast.warning(message, { toastId: message });
            return false;
        }
        const card = deckRef.current[from][index];
        dispatch({ type: "move", from, index, to, toIndex });
        const t = tRef.current;
        if (from === to) {
            announce(t("announce.position", { card: card.name, position: (toIndex ?? deckRef.current[to].length - 1) + 1 }));
        } else {
            announce(t("announce.moved", { card: card.name, zone: t(`zone.${to}`) }));
        }
        return true;
    }, []);

    const removeCard = useCallback((zone, index) => {
        const card = deckRef.current[zone][index];
        if (!card) return;
        dispatch({ type: "remove", zone, index });
        announce(tRef.current("announce.removed", { card: card.name, zone: tRef.current(`zone.${zone}`) }));
    }, []);
    const setDeck = useCallback((newDeck) => dispatch({ type: "set", deck: newDeck }), []);
    const clearDeck = useCallback(() => dispatch({ type: "clear" }), []);

    // True while a deck set with dealDeck() animates in, card by card (DeckZone).
    const [dealing, setDealing] = useState(false);
    const dealTimer = useRef(null);
    const dealDeck = useCallback((newDeck) => {
        dispatch({ type: "set", deck: newDeck });
        setDealing(true);
        clearTimeout(dealTimer.current);
        const count = newDeck.main.length + newDeck.extra.length + newDeck.side.length;
        dealTimer.current = setTimeout(() => setDealing(false), dealTotal(count) + 100);
    }, []);

    const issues = useMemo(() => validateForFormat(deck, format), [deck, format]);

    const value = useMemo(
        () => ({ deck, issues, deckInfo, setDeckInfo, addCard, moveCard, removeCard, setDeck, clearDeck, dealDeck, dealing }),
        [deck, issues, deckInfo, addCard, moveCard, removeCard, setDeck, clearDeck, dealDeck, dealing]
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
