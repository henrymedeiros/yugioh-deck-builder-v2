import React, { useMemo, useState } from "react";
import Modal from "./ui/Modal.jsx";
import { useDecksContext } from "../contexts/DecksContext.jsx";
import { atLeast, groupProbability } from "../lib/probability.js";
import { useI18n } from "../i18n/useI18n.js";

const percent = (p) => `${(p * 100).toFixed(1)}%`;

let nextId = 1;
const newCondition = () => ({ id: nextId++, names: [], min: 1 });

/** Unique cards of the main deck with their number of copies. */
function useMainDeckCards() {
    const { deck } = useDecksContext();
    return useMemo(() => {
        const byName = new Map();
        for (const card of deck.main) byName.set(card.name, (byName.get(card.name) ?? 0) + 1);
        return [...byName].map(([name, copies]) => ({ name, copies })).sort((a, b) => b.copies - a.copies || a.name.localeCompare(b.name));
    }, [deck.main]);
}

function Condition({ condition, index, cards, usedElsewhere, onChange, onRemove, handSize, deckSize }) {
    const { t } = useI18n();
    const size = condition.names.reduce((sum, name) => sum + (cards.find((c) => c.name === name)?.copies ?? 0), 0);
    const chance = size > 0 ? atLeast({ deckSize, copies: size, handSize, min: condition.min }) : null;

    function toggle(name) {
        const names = condition.names.includes(name) ? condition.names.filter((n) => n !== name) : [...condition.names, name];
        onChange({ ...condition, names });
    }

    return (
        <fieldset className="condition">
            <legend>{t("odds.condition", { number: index + 1 })}</legend>
            <div className="condition-header">
                <label>
                    {t("odds.atLeast")}{" "}
                    <input
                        type="number"
                        min="1"
                        max={handSize}
                        value={condition.min}
                        onChange={(e) => onChange({ ...condition, min: Math.max(1, Math.min(handSize, Number(e.target.value) || 1)) })}
                    />{" "}
                    {t("odds.ofCards", { count: size })}
                </label>
                {chance != null && <strong>{percent(chance)}</strong>}
                {onRemove && (
                    <button className="danger-button" onClick={onRemove}>
                        {t("odds.remove")}
                    </button>
                )}
            </div>
            <ul className="condition-cards">
                {cards.map(({ name, copies }) => {
                    const takenBy = usedElsewhere.get(name);
                    return (
                        <li key={name}>
                            <label className={takenBy ? "opacity-50" : ""}>
                                <input
                                    type="checkbox"
                                    checked={condition.names.includes(name)}
                                    disabled={Boolean(takenBy)}
                                    onChange={() => toggle(name)}
                                />
                                {name} ×{copies}
                                {takenBy && <span className="text-xs"> {t("odds.inCondition", { number: takenBy })}</span>}
                            </label>
                        </li>
                    );
                })}
            </ul>
        </fieldset>
    );
}

/** Chance to open with combinations of cards (e.g. 1 starter and 1 extender). */
export default function ProbabilityModal({ open, onClose }) {
    const { deck } = useDecksContext();
    const { t } = useI18n();
    const cards = useMainDeckCards();
    const deckSize = deck.main.length;
    const [handSize, setHandSize] = useState(5);
    const [conditions, setConditions] = useState(() => [newCondition()]);

    // Card names still in the deck, so removed cards drop out of the conditions.
    const live = conditions.map((c) => ({ ...c, names: c.names.filter((name) => cards.some((card) => card.name === name)) }));
    const copiesOf = (name) => cards.find((c) => c.name === name)?.copies ?? 0;
    const active = live.filter((c) => c.names.length > 0);
    const combined =
        active.length > 0
            ? groupProbability({
                  deckSize,
                  handSize,
                  groups: active.map((c) => ({ size: c.names.reduce((sum, n) => sum + copiesOf(n), 0), min: c.min })),
              })
            : null;

    const update = (id, next) => setConditions((list) => list.map((c) => (c.id === id ? next : c)));

    return (
        <Modal open={open} onClose={onClose} title={t("odds.title")} className="probability">
            {deckSize < handSize ? (
                <p>{t("odds.tooSmall", { size: handSize })}</p>
            ) : (
                <>
                    <div className="tool-bar">
                        <fieldset className="segmented">
                            <legend className="sr-only">{t("odds.handSize")}</legend>
                            <label>
                                <input type="radio" name="hand-size" checked={handSize === 5} onChange={() => setHandSize(5)} />
                                {t("hand.first")}
                            </label>
                            <label>
                                <input type="radio" name="hand-size" checked={handSize === 6} onChange={() => setHandSize(6)} />
                                {t("hand.second")}
                            </label>
                        </fieldset>
                        <span className="text-white/70">{t("odds.deckSize", { count: deckSize })}</span>
                    </div>

                    <p className="result" aria-live="polite">
                        {combined == null ? (
                            t("odds.pick")
                        ) : (
                            <>
                                {active.length > 1 ? t("odds.all") : t("odds.one")}{" "}
                                <strong>{percent(combined)}</strong>
                            </>
                        )}
                    </p>

                    <div className="conditions">
                        {live.map((condition, index) => {
                            const usedElsewhere = new Map();
                            live.forEach((other, otherIndex) => {
                                if (other.id !== condition.id) other.names.forEach((name) => usedElsewhere.set(name, otherIndex + 1));
                            });
                            return (
                                <Condition
                                    key={condition.id}
                                    index={index}
                                    condition={condition}
                                    cards={cards}
                                    usedElsewhere={usedElsewhere}
                                    handSize={handSize}
                                    deckSize={deckSize}
                                    onChange={(next) => update(condition.id, next)}
                                    onRemove={
                                        live.length > 1 ? () => setConditions((list) => list.filter((c) => c.id !== condition.id)) : null
                                    }
                                />
                            );
                        })}
                    </div>
                    <button className="btn btn-outline mt-3" onClick={() => setConditions((list) => [...list, newCondition()])}>
                        {t("odds.add")}
                    </button>
                </>
            )}
        </Modal>
    );
}
