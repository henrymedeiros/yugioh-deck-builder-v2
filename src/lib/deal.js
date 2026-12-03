// Timing of the "deal" animation that fills the deck one card at a time.

const MAX_STAGGER = 45; // ms between two cards
const MAX_SPREAD = 2000; // ms between the first and the last card
export const DEAL_DURATION = 300; // ms one card takes to land

/** Delay between cards for a deck of `count` cards: never longer than ~2.3s in total. */
export function dealStagger(count) {
    if (count <= 1) return 0;
    return Math.min(MAX_STAGGER, MAX_SPREAD / (count - 1));
}

/** Time from the first card leaving to the last one landing. */
export function dealTotal(count) {
    return Math.max(0, count - 1) * dealStagger(count) + DEAL_DURATION;
}

/** Index of a zone's first card in the dealing order: Main, then Extra, then Side. */
export function dealOffset(deck, zone) {
    if (zone === "main") return 0;
    if (zone === "extra") return deck.main.length;
    return deck.main.length + deck.extra.length;
}

/** Waits for the card images (up to `timeout` ms), so cards don't land blank. */
export function preloadImages(urls, timeout = 1500) {
    const loads = urls.map(
        (url) =>
            new Promise((resolve) => {
                const image = new Image();
                image.onload = image.onerror = resolve;
                image.src = url;
            })
    );
    return Promise.race([Promise.all(loads), new Promise((resolve) => setTimeout(resolve, timeout))]);
}
