import React, { useMemo } from "react";
import CardIcon from "./CardIcon";
import { equivalentTypes } from "../lib/constants";
import { usePreferences } from "../contexts/PreferencesContext";
import { deckPrice, formatMoney, VENDORS } from "../lib/prices";
import { useI18n } from "../i18n/useI18n.js";

/** Card type a card is counted as (e.g. Flip Effect Monster -> Effect Monster). */
function baseType(type) {
    for (const [base, types] of Object.entries(equivalentTypes)) {
        if (types.includes(type)) return base;
    }
    return type;
}

/** Cards per type and price of one zone, shown in its title bar. */
function DeckStats({ deck }) {
    const { vendor } = usePreferences();
    const { t } = useI18n();

    const counts = useMemo(() => {
        const result = new Map();
        deck.forEach((card) => {
            const type = baseType(card.type);
            result.set(type, (result.get(type) ?? 0) + 1);
        });
        return [...result];
    }, [deck]);

    const price = useMemo(() => deckPrice(deck, vendor), [deck, vendor]);

    return (
        <div className="flex items-center gap-4">
            <span
                title={
                    price.missing
                        ? t("deck.noPriceTitle", { vendor: VENDORS[vendor].label, count: price.missing })
                        : t("deck.priceTitle", { vendor: VENDORS[vendor].label })
                }
            >
                {formatMoney(price.total, vendor)}
                {price.missing > 0 && "*"}
            </span>
            {counts.map(([type, count]) => (
                <div key={type} className="flex items-center gap-2" title={type}>
                    <CardIcon cardType={type} />
                    <span>
                        <span className="sr-only">{type}: </span>[{count}]
                    </span>
                </div>
            ))}
        </div>
    );
}

export default DeckStats;
