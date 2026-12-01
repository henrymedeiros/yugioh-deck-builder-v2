import { useEffect, useRef, useState } from "react";

const MOVES = {
    ArrowRight: (i) => i + 1,
    ArrowLeft: (i) => i - 1,
    ArrowDown: (i, columns) => i + columns,
    ArrowUp: (i, columns) => i - columns,
    Home: () => 0,
    End: (i, columns, count) => count - 1,
};

/**
 * Roving tabindex for a grid of cards: one Tab stop per grid, arrow keys
 * move between cards. `focusAfterRender(i)` keeps focus in the grid after
 * the card under it is removed or moved.
 */
export function useRovingFocus(count, columns) {
    const [active, setActive] = useState(0);
    const refs = useRef([]);
    const pending = useRef(null);
    const current = Math.min(active, Math.max(count - 1, 0));

    useEffect(() => {
        if (pending.current == null) return;
        const index = Math.min(pending.current, count - 1);
        pending.current = null;
        if (index >= 0) {
            refs.current[index]?.focus();
            setActive(index);
        }
    });

    function handleArrowKeys(e, index) {
        const move = MOVES[e.key];
        if (!move || e.altKey || e.ctrlKey || e.metaKey) return false;
        e.preventDefault();
        const next = move(index, columns, count);
        if (next >= 0 && next < count) {
            refs.current[next]?.focus();
            setActive(next);
        }
        return true;
    }

    const itemProps = (index, onFocus) => ({
        ref: (el) => (refs.current[index] = el),
        tabIndex: index === current ? 0 : -1,
        onFocus: () => {
            setActive(index);
            onFocus?.();
        },
    });

    return { itemProps, handleArrowKeys, focusAfterRender: (index) => (pending.current = index) };
}
