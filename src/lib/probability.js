// Opening hand odds (hypergeometric distribution) and test hand draws.

/** Binomial coefficient C(n, k). */
export function choose(n, k) {
    if (k < 0 || k > n) return 0;
    k = Math.min(k, n - k);
    let result = 1;
    for (let i = 1; i <= k; i++) {
        result = (result * (n - k + i)) / i;
    }
    return Math.round(result);
}

/**
 * Chance that the hand has every group within its bounds. Groups are
 * disjoint sets of cards: { size: copies in the deck, min, max }.
 * Counts every way to split the hand between the groups and the rest of
 * the deck (multivariate hypergeometric).
 */
export function groupProbability({ deckSize, handSize, groups }) {
    const total = choose(deckSize, handSize);
    if (total === 0) return 0;
    const others = deckSize - groups.reduce((sum, g) => sum + g.size, 0);
    if (others < 0) return 0;

    function ways(index, cardsLeft) {
        if (index === groups.length) return choose(others, cardsLeft);
        const { size, min = 0, max = size } = groups[index];
        let sum = 0;
        for (let x = min; x <= Math.min(max, size, cardsLeft); x++) {
            sum += choose(size, x) * ways(index + 1, cardsLeft - x);
        }
        return sum;
    }

    return ways(0, handSize) / total;
}

/** Chance to draw at least `min` of `copies` cards in a hand. */
export function atLeast({ deckSize, copies, handSize, min }) {
    return groupProbability({ deckSize, handSize, groups: [{ size: copies, min }] });
}

/** Fisher-Yates shuffle; returns a new array. */
export function shuffle(cards, random = Math.random) {
    const result = [...cards];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}

/** Shuffles the deck and draws `size` cards; `rest` is the deck after the draw. */
export function drawHand(cards, size, random = Math.random) {
    const deck = shuffle(cards, random);
    return { hand: deck.slice(0, size), rest: deck.slice(size) };
}
