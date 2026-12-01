import React from "react";
import Modal from "./ui/Modal.jsx";
import { FORMATS } from "../lib/banlist.js";

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

/** Lists the decks saved in this browser. */
export default function MyDecksModal({ open, onClose, library, currentId }) {
    return (
        <Modal open={open} onClose={onClose} title="My Decks" className="my-decks">
            {library.decks.length === 0 ? (
                <p className="text-white/70">
                    No saved decks yet. Give your deck a name and press <strong>Save</strong>.
                </p>
            ) : (
                <ul className="saved-decks">
                    {library.decks.map((saved) => (
                        <li key={saved.id} className={saved.id === currentId ? "is-current" : ""}>
                            <div className="saved-deck-info">
                                <strong>{saved.name}</strong>
                                <span>
                                    {saved.main.length} main · {saved.extra.length} extra · {saved.side.length} side ·{" "}
                                    {FORMATS[saved.format]?.label ?? saved.format} · {dateFormat.format(saved.updatedAt)}
                                </span>
                            </div>
                            <div className="saved-deck-actions">
                                <button
                                    className="nav-button"
                                    onClick={() => {
                                        if (library.open(saved.id)) onClose();
                                    }}
                                >
                                    Open
                                </button>
                                <button className="danger-button" onClick={() => library.remove(saved.id)}>
                                    Delete
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </Modal>
    );
}
