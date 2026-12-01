import { banStatus } from "../lib/banlist.js";

/** Accessible name of a card: its name plus its banlist status, if any. */
export function cardLabel(card, format) {
    const status = banStatus(card, format);
    return status ? `${card.name} (${status})` : card.name;
}
