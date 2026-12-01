import React from "react";
import { useDecksContext, ZONE_NAMES } from "../contexts/DecksContext.jsx";

export function issueMessage(issue) {
    switch (issue.type) {
        case "main-too-small":
            return `Main Deck needs at least ${issue.min} cards (has ${issue.count}).`;
        case "zone-too-big":
            return `${ZONE_NAMES[issue.zone]} has ${issue.count} cards (max ${issue.max}).`;
        case "too-many-copies":
            return `${issue.name}: ${issue.count} copies (max ${issue.limit}).`;
        default:
            return "Unknown problem.";
    }
}

/** One line telling if the deck is legal, with the list of problems on demand. */
export default function DeckStatus() {
    const { deck, issues } = useDecksContext();
    const isEmpty = deck.main.length + deck.extra.length + deck.side.length === 0;

    if (isEmpty) {
        return <div className="deck-status text-white/60">Empty deck</div>;
    }
    if (issues.length === 0) {
        return (
            <div className="deck-status text-emerald-400" role="status">
                ✔ Legal deck
            </div>
        );
    }
    return (
        <details className="deck-status deck-status--issues" role="status">
            <summary className="text-amber-400 cursor-pointer">
                ⚠ {issues.length} {issues.length === 1 ? "problem" : "problems"}: {issueMessage(issues[0])}
            </summary>
            <ul>
                {issues.map((issue, i) => (
                    <li key={i}>{issueMessage(issue)}</li>
                ))}
            </ul>
        </details>
    );
}
