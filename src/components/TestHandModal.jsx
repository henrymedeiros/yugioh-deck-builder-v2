import React, { useCallback, useEffect, useState } from "react";
import Modal from "./ui/Modal.jsx";
import { useDecksContext } from "../contexts/DecksContext.jsx";
import { drawHand } from "../lib/probability.js";

const HAND_SIZES = { first: 5, second: 6 };

/** Draws random opening hands from the main deck. */
export default function TestHandModal({ open, onClose }) {
    const { deck } = useDecksContext();
    const [goingFirst, setGoingFirst] = useState(true);
    const [draw, setDraw] = useState({ hand: [], rest: [] });
    const handSize = HAND_SIZES[goingFirst ? "first" : "second"];

    const newHand = useCallback(() => setDraw(drawHand(deck.main, handSize)), [deck.main, handSize]);

    useEffect(() => {
        if (open) newHand();
    }, [open, newHand]);

    function drawOne() {
        setDraw(({ hand, rest }) => (rest.length ? { hand: [...hand, rest[0]], rest: rest.slice(1) } : { hand, rest }));
    }

    return (
        <Modal open={open} onClose={onClose} title="Test hand" className="test-hand">
            {deck.main.length < handSize ? (
                <p>The Main Deck needs at least {handSize} cards to draw a hand.</p>
            ) : (
                <>
                    <div className="tool-bar">
                        <fieldset className="segmented">
                            <legend className="sr-only">Turn order</legend>
                            <label>
                                <input type="radio" name="turn" checked={goingFirst} onChange={() => setGoingFirst(true)} />
                                Going first (5)
                            </label>
                            <label>
                                <input type="radio" name="turn" checked={!goingFirst} onChange={() => setGoingFirst(false)} />
                                Going second (6)
                            </label>
                        </fieldset>
                        <button className="nav-button" onClick={newHand}>
                            New hand
                        </button>
                        <button className="nav-button" onClick={drawOne} disabled={draw.rest.length === 0}>
                            Draw 1
                        </button>
                        <span className="text-white/70" aria-live="polite">
                            {draw.rest.length} cards left in deck
                        </span>
                    </div>
                    <ul className="hand" aria-label="Hand">
                        {draw.hand.map((card, i) => (
                            <li key={i}>
                                <img src={card.imgUrlBig ?? card.imgUrl} alt={card.name} title={card.name} />
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </Modal>
    );
}
