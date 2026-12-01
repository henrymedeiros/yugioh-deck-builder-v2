import React, { useState } from "react";
import { useDecksContext } from "../contexts/DecksContext.jsx";
import { useFormat } from "../contexts/FormatContext.jsx";
import { FORMATS } from "../lib/banlist.js";
import { sortDeck } from "../lib/sort.js";
import { usePreferences } from "../contexts/PreferencesContext.jsx";
import { deckPrice, formatMoney, VENDORS } from "../lib/prices.js";
import { ZONES } from "../lib/deckRules.js";
import { useI18n } from "../i18n/useI18n.js";
import PricesModal from "./PricesModal.jsx";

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

function FormatSelect() {
    const { format, setFormat } = useFormat();
    const { t } = useI18n();
    return (
        <label className="format-select">
            {t("status.format")}{" "}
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
    const { t } = useI18n();
    const formatLabel = FORMATS[format].label;
    const isEmpty = deck.main.length + deck.extra.length + deck.side.length === 0;

    if (isEmpty) return <span className="text-white/60">{t("status.empty")}</span>;
    if (issues.length === 0) {
        return <span className="text-emerald-400">{t("status.legal", { format: formatLabel })}</span>;
    }
    return (
        <details className="deck-issues">
            <summary className="text-amber-400 cursor-pointer">
                {issues.length === 1 ? t("status.problem") : t("status.problems", { count: issues.length })}
                <span className="first-issue">: {issueMessage(issues[0], formatLabel, t)}</span>
            </summary>
            <ul>
                {issues.map((issue, i) => (
                    <li key={i}>{issueMessage(issue, formatLabel, t)}</li>
                ))}
            </ul>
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
                className="sort-button"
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
        <button className="sort-button" onClick={() => setDeck(sortDeck(deck))} title={t("status.sortTitle")}>
            {t("status.sort")}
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
