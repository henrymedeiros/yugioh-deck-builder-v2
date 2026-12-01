// Card prices per store, from card_prices of the YGOPRODeck API.
import { ZONES } from "./deckRules.js";

export const VENDORS = {
    tcgplayer: { label: "TCGplayer", currency: "USD", field: "tcgplayer_price" },
    cardmarket: { label: "Cardmarket", currency: "EUR", field: "cardmarket_price" },
    coolstuffinc: { label: "CoolStuffInc", currency: "USD", field: "coolstuffinc_price" },
};
export const DEFAULT_VENDOR = "tcgplayer";

/** Price of one copy, or null when the store has no price for it. */
export function cardPrice(card, vendor) {
    const value = parseFloat(card.prices?.[VENDORS[vendor].field]);
    return Number.isFinite(value) && value > 0 ? value : null;
}

const round = (value) => Math.round(value * 100) / 100;

export function deckPrice(cards, vendor) {
    let total = 0;
    let missing = 0;
    for (const card of cards) {
        const price = cardPrice(card, vendor);
        if (price == null) missing++;
        else total += price;
    }
    return { total: round(total), missing };
}

/** One row per card and zone, most expensive first inside each zone. */
export function priceBreakdown(deck, vendor) {
    return ZONES.flatMap((zone) => {
        const rows = new Map();
        for (const card of deck[zone]) {
            const row = rows.get(card.name) ?? { zone, name: card.name, copies: 0, unit: cardPrice(card, vendor) };
            row.copies++;
            rows.set(card.name, row);
        }
        return [...rows.values()]
            .map((row) => ({ ...row, subtotal: row.unit == null ? null : round(row.unit * row.copies) }))
            .sort((a, b) => (b.subtotal ?? -1) - (a.subtotal ?? -1) || a.name.localeCompare(b.name));
    });
}

export function formatMoney(value, vendor) {
    return new Intl.NumberFormat(undefined, { style: "currency", currency: VENDORS[vendor].currency }).format(value);
}
