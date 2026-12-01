import React, { useState } from "react";
import { useDecksContext, ZONE_NAMES } from "../contexts/DecksContext.jsx";
import { useFormat } from "../contexts/FormatContext.jsx";
import { FORMATS } from "../lib/banlist.js";
import { sortDeck } from "../lib/sort.js";
import { usePreferences } from "../contexts/PreferencesContext.jsx";
import { deckPrice, formatMoney, VENDORS } from "../lib/prices.js";
import { ZONES } from "../lib/deckRules.js";
import PricesModal from "./PricesModal.jsx";

const LIMIT_NAMES = { 0: "Forbidden", 1: "Limited", 2: "Semi-Limited" };

export function issueMessage(issue, formatLabel) {
    switch (issue.type) {
        case "main-too-small":
            return `Main Deck needs at least ${issue.min} cards (has ${issue.count}).`;
        case "zone-too-big":
            return `${ZONE_NAMES[issue.zone]} has ${issue.count} cards (max ${issue.max}).`;
        case "too-many-copies":
            if (issue.limit === 0) return `${issue.name} is Forbidden in ${formatLabel}.`;
            if (issue.limit < 3) {
                return `${issue.name} is ${LIMIT_NAMES[issue.limit]} in ${formatLabel}: ${issue.count} copies (max ${issue.limit}).`;
            }
            return `${issue.name}: ${issue.count} copies (max ${issue.limit}).`;
        case "not-in-format":
            return `${issue.name} is not legal in ${formatLabel}.`;
        default:
            return "Unknown problem.";
    }
}

function FormatSelect() {
    const { format, setFormat } = useFormat();
    return (
        <label className="format-select">
            Format:{" "}
            <select value={format} onChange={(e) => setFormat(e.target.value)}>
                {Object.entries(FORMATS).map(([key, { label }]) => (
                    <option key={key} value={key}>
                        {label}
                    </option>
                ))}
            </select>
        </label>
    );
}

function StatusText() {
    const { deck, issues } = useDecksContext();
    const { format } = useFormat();
    const formatLabel = FORMATS[format].label;
    const isEmpty = deck.main.length + deck.extra.length + deck.side.length === 0;

    if (isEmpty) return <span className="text-white/60">Empty deck</span>;
    if (issues.length === 0) {
        return <span className="text-emerald-400">✔ Legal in {formatLabel}</span>;
    }
    return (
        <details className="deck-issues">
            <summary className="text-amber-400 cursor-pointer">
                ⚠ {issues.length} {issues.length === 1 ? "problem" : "problems"}
                <span className="first-issue">: {issueMessage(issues[0], formatLabel)}</span>
            </summary>
            <ul>
                {issues.map((issue, i) => (
                    <li key={i}>{issueMessage(issue, formatLabel)}</li>
                ))}
            </ul>
        </details>
    );
}

function PriceButton() {
    const { deck } = useDecksContext();
    const { vendor } = usePreferences();
    const [open, setOpen] = useState(false);
    const price = deckPrice(ZONES.flatMap((zone) => deck[zone]), vendor);
    return (
        <>
            <button className="sort-button" onClick={() => setOpen(true)} title={`Deck price at ${VENDORS[vendor].label}`}>
                {formatMoney(price.total, vendor)}
                {price.missing > 0 && "*"}
            </button>
            <PricesModal open={open} onClose={() => setOpen(false)} />
        </>
    );
}

function SortButton() {
    const { deck, setDeck } = useDecksContext();
    return (
        <button className="sort-button" onClick={() => setDeck(sortDeck(deck))} title="Sort monsters, spells and traps">
            Sort deck
        </button>
    );
}

/** Format picker, a line telling if the deck is legal in it, and deck actions. */
export default function DeckStatus() {
    return (
        <div className="deck-status">
            <FormatSelect />
            <div role="status" className="min-w-0 flex-1">
                <StatusText />
            </div>
            <PriceButton />
            <SortButton />
        </div>
    );
}
