// Card size for a deck zone: as big as the zone allows, packed together.
export const CARD_RATIO = 421 / 614; // width / height of a card image

/**
 * `step` is the distance between the left edges of neighbouring cards.
 * Multi-row zones shrink cards to fit the width; a single row (Extra, Side)
 * keeps full size and overlaps cards instead, like the game's editor.
 */
export function fitCards({ width, height, columns, rows, count, gap }) {
    if (width <= 0 || height <= 0) return null;
    let cardHeight = (height - (rows - 1) * gap) / rows;
    let cardWidth = cardHeight * CARD_RATIO;

    if (rows > 1 && columns * cardWidth + (columns - 1) * gap > width) {
        cardWidth = (width - (columns - 1) * gap) / columns;
        cardHeight = cardWidth / CARD_RATIO;
    }
    if (rows === 1 && cardWidth > width) {
        cardWidth = width;
        cardHeight = cardWidth / CARD_RATIO;
    }

    let step = cardWidth + gap;
    if (rows === 1 && count > 1) step = Math.min(step, (width - cardWidth) / (count - 1));
    return { cardWidth, cardHeight, step };
}
