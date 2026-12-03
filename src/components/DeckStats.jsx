import React, { useMemo } from "react";
import { usePreferences } from "../contexts/PreferencesContext";
import { deckPrice, formatMoney, VENDORS } from "../lib/prices";
import { GROUP_COLORS, summarize } from "../lib/deckSummary.js";
import { ZONE_LIMITS } from "../lib/deckRules.js";
import { useI18n } from "../i18n/useI18n.js";

// Groups whose label changes for one card ("1 spell"); "1 Fusion" reads fine as is.
const HAS_SINGULAR = new Set(["monster", "spell", "trap"]);

/** "40 / 60": cards in a zone over its limit. */
export function ZoneCount({ count, max }) {
    return (
        <span className="zone-count num">
            {count}
            <span className="zone-count-max"> / {max}</span>
        </span>
    );
}

/** Cards per group with their frame color, then the zone's price. */
export default function DeckStats({ deck, zone }) {
    const { vendor } = usePreferences();
    const { t } = useI18n();
    const groups = useMemo(() => summarize(deck, zone), [deck, zone]);
    const price = useMemo(() => deckPrice(deck, vendor), [deck, vendor]);

    return (
        <div className="deck-stats">
            {groups.map(({ group, count }) => (
                <span key={group} className="deck-stat">
                    <span className="swatch" style={{ background: GROUP_COLORS[group] }} aria-hidden="true" />
                    {t(count === 1 && HAS_SINGULAR.has(group) ? `stats.${group}.one` : `stats.${group}`, { count })}
                </span>
            ))}
            {deck.length > 0 && (
                <span
                    className="deck-price num"
                    title={
                        price.missing
                            ? t("deck.noPriceTitle", { vendor: VENDORS[vendor].label, count: price.missing })
                            : t("deck.priceTitle", { vendor: VENDORS[vendor].label })
                    }
                >
                    {formatMoney(price.total, vendor)}
                    {price.missing > 0 && "*"}
                </span>
            )}
        </div>
    );
}

/**
 * The Main Deck at a glance: a 0-60 track filled by monsters, spells and traps,
 * with a white tick at the 40 card minimum.
 */
export function DeckBar({ deck }) {
    const { t } = useI18n();
    const { min, max } = ZONE_LIMITS.main;
    const groups = summarize(deck, "main");
    let left = 0;
    return (
        <div className="deck-bar" role="img" aria-label={t("deck.bar", { count: deck.length, max, min })}>
            <span className="deck-bar-track" />
            {groups.map(({ group, count }) => {
                // Full-width strip moved and scaled into place, so changes animate on transform only.
                const share = Math.min(count, max - left) / max;
                const style = { transform: `translateX(${(left / max) * 100}%) scaleX(${share})`, background: GROUP_COLORS[group] };
                left += count;
                return <span key={group} className="deck-bar-fill" style={style} />;
            })}
            <span className="deck-bar-tick" style={{ left: `${(min / max) * 100}%` }} />
            <span className="deck-bar-end" />
        </div>
    );
}
