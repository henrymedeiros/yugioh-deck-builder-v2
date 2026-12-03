import React, { useState } from "react";
import { useDecksContext } from "../contexts/DecksContext.jsx";
import { useFormat } from "../contexts/FormatContext.jsx";
import { FORMATS } from "../lib/banlist.js";
import { sortDeck } from "../lib/sort.js";
import { usePreferences } from "../contexts/PreferencesContext.jsx";
import { deckPrice, formatMoney, VENDORS } from "../lib/prices.js";
import { ZONE_LIMITS, ZONES } from "../lib/deckRules.js";
import { useI18n } from "../i18n/useI18n.js";
import PricesModal from "./PricesModal.jsx";
import RingIcon from "./ui/RingIcon.jsx";

const LIMIT_STATUS = { 1: "Limited", 2: "Semi-Limited" };

export function issueMessage(issue, format, t) {
    switch (issue.type) {
        case "main-too-small":
            return t("issue.mainTooSmall", issue);
        case "zone-too-big":
            return t("issue.zoneTooBig", { ...issue, zone: t(`zone.${issue.zone}`) });
        case "too-many-copies":
            if (issue.limit === 0) return t("issue.forbidden", { card: issue.name, format });
            if (issue.limit < 3) {
                return t("issue.limited", { ...issue, card: issue.name, format, status: t(`ban.${LIMIT_STATUS[issue.limit]}`) });
            }
            return t("issue.copies", { ...issue, card: issue.name });
        case "not-in-format":
            return t("issue.notInFormat", { card: issue.name, format });
        default:
            return issue.type;
    }
}

function FormatPicker() {
    const { format, setFormat } = useFormat();
    const { t } = useI18n();
    return (
        <div className="segmented-control" role="group" aria-label={t("status.formatGroup")}>
            {Object.entries(FORMATS).map(([key, { label }]) => (
                <button key={key} type="button" aria-pressed={key === format} onClick={() => setFormat(key)}>
                    {label}
                </button>
            ))}
        </div>
    );
}

function StatusText() {
    const { deck, issues } = useDecksContext();
    const { format } = useFormat();
    const { t } = useI18n();
    const formatLabel = FORMATS[format].label;
    const isEmpty = deck.main.length + deck.extra.length + deck.side.length === 0;

    if (isEmpty) {
        const missing = ZONE_LIMITS.main.min;
        return <span className="status-note">{t("status.needs", { count: missing })}</span>;
    }
    if (issues.length === 0) {
        return (
            <span className="status-line">
                <RingIcon kind="check" />
                {t("status.legal", { format: formatLabel })}
            </span>
        );
    }
    const count = issues.length === 1 ? t("status.problemIn", { format: formatLabel }) : t("status.problemsIn", { count: issues.length, format: formatLabel });
    return (
        <details className="deck-issues">
            <summary className="status-line">
                <RingIcon kind="alert" />
                <span className="issues-count">{count}</span>
                <span className="first-issue">{issueMessage(issues[0], formatLabel, t)}</span>
                <svg className="chevron" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" focusable="false">
                    <path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" />
                </svg>
            </summary>
            <ol>
                {issues.map((issue, i) => (
                    <li key={i}>
                        <span className="issue-number num">{i + 1}</span>
                        <span>{issueMessage(issue, formatLabel, t)}</span>
                    </li>
                ))}
            </ol>
        </details>
    );
}

function PriceButton() {
    const { deck } = useDecksContext();
    const { vendor } = usePreferences();
    const { t } = useI18n();
    const [open, setOpen] = useState(false);
    const price = deckPrice(ZONES.flatMap((zone) => deck[zone]), vendor);
    return (
        <>
            <button
                className="btn btn-outline btn-sm num"
                onClick={() => setOpen(true)}
                title={t("status.priceTitle", { vendor: VENDORS[vendor].label })}
            >
                {formatMoney(price.total, vendor)}
                {price.missing > 0 && "*"}
            </button>
            <PricesModal open={open} onClose={() => setOpen(false)} />
        </>
    );
}

function SortButton() {
    const { deck, setDeck } = useDecksContext();
    const { t } = useI18n();
    return (
        <button
            className="btn btn-outline btn-sm btn-icon"
            onClick={() => setDeck(sortDeck(deck))}
            aria-label={t("status.sort")}
            title={t("status.sortTitle")}
        >
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
                <path d="M4 2v10M1.5 9.5L4 12l2.5-2.5M10 12V2M7.5 4.5L10 2l2.5 2.5" fill="none" stroke="currentColor" strokeWidth="1.3" />
            </svg>
        </button>
    );
}

/** Format picker, a line telling if the deck is legal in it, and deck actions. */
export default function DeckStatus() {
    return (
        <div className="deck-status">
            <FormatPicker />
            <div role="status" className="deck-status-text">
                <StatusText />
            </div>
            <div className="deck-status-actions">
                <PriceButton />
                <SortButton />
            </div>
        </div>
    );
}
