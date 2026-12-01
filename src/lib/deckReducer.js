import { checkAdd, checkMove, emptyDeck } from "./deckRules.js";

const without = (list, index) => list.filter((_, i) => i !== index);

function insertAt(list, index, item) {
    const copy = [...list];
    copy.splice(index ?? copy.length, 0, item);
    return copy;
}

/**
 * Pure reducer for the deck being edited. Actions that break the rules
 * return the same state, so callers can't put the deck in an illegal state.
 */
export function deckReducer(deck, action) {
    switch (action.type) {
        case "add": {
            if (!checkAdd(deck, action.card, action.zone, action.limit).ok) return deck;
            return { ...deck, [action.zone]: insertAt(deck[action.zone], action.toIndex, action.card) };
        }
        case "remove": {
            return { ...deck, [action.zone]: without(deck[action.zone], action.index) };
        }
        case "move": {
            const { from, index, to, toIndex } = action;
            if (!checkMove(deck, from, index, to).ok) return deck;
            const card = deck[from][index];
            if (from === to) {
                return { ...deck, [from]: insertAt(without(deck[from], index), toIndex, card) };
            }
            return { ...deck, [from]: without(deck[from], index), [to]: insertAt(deck[to], toIndex, card) };
        }
        case "set": {
            return { ...emptyDeck(), ...action.deck };
        }
        case "clear": {
            return emptyDeck();
        }
        default:
            throw new Error(`Unknown deck action: ${action.type}`);
    }
}
