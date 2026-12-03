import React, { useCallback, useEffect, useState } from "react";
import Modal from "./ui/Modal.jsx";
import { useDecksContext } from "../contexts/DecksContext.jsx";
import { drawHand } from "../lib/probability.js";
import { useI18n } from "../i18n/useI18n.js";

const HAND_SIZES = { first: 5, second: 6 };

/** Draws random opening hands from the main deck. */
export default function TestHandModal({ open, onClose }) {
    const { deck } = useDecksContext();
    const { t } = useI18n();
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
        <Modal open={open} onClose={onClose} title={t("hand.title")} className="test-hand">
            {deck.main.length < handSize ? (
                <p>{t("hand.tooSmall", { size: handSize })}</p>
            ) : (
                <>
                    <div className="tool-bar">
                        <fieldset className="segmented">
                            <legend className="sr-only">{t("hand.turnOrder")}</legend>
                            <label>
                                <input type="radio" name="turn" checked={goingFirst} onChange={() => setGoingFirst(true)} />
                                {t("hand.first")}
                            </label>
                            <label>
                                <input type="radio" name="turn" checked={!goingFirst} onChange={() => setGoingFirst(false)} />
                                {t("hand.second")}
                            </label>
                        </fieldset>
                        <button className="btn btn-outline" onClick={newHand}>
                            {t("hand.new")}
                        </button>
                        <button className="btn btn-outline" onClick={drawOne} disabled={draw.rest.length === 0}>
                            {t("hand.draw")}
                        </button>
                        <span className="text-white/70" aria-live="polite">
                            {t("hand.left", { count: draw.rest.length })}
                        </span>
                    </div>
                    <ul className="hand" aria-label={t("hand.hand")}>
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
