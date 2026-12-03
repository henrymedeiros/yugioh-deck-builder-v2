import React from "react";
import Modal from "./ui/Modal.jsx";
import { FORMATS } from "../lib/banlist.js";
import { useI18n } from "../i18n/useI18n.js";

/** Lists the decks saved in this browser. */
export default function MyDecksModal({ open, onClose, library, currentId }) {
    const { t, lang } = useI18n();
    const dateFormat = new Intl.DateTimeFormat(lang === "pt" ? "pt-BR" : "en", { dateStyle: "medium", timeStyle: "short" });

    return (
        <Modal open={open} onClose={onClose} title={t("nav.myDecks")} className="my-decks">
            {library.decks.length === 0 ? (
                <p className="text-white/70">{t("library.empty")}</p>
            ) : (
                <ul className="saved-decks">
                    {library.decks.map((saved) => (
                        <li key={saved.id} className={saved.id === currentId ? "is-current" : ""}>
                            <div className="saved-deck-info">
                                <strong>{saved.name}</strong>
                                <span>
                                    {t("library.summary", {
                                        main: saved.main.length,
                                        extra: saved.extra.length,
                                        side: saved.side.length,
                                        format: FORMATS[saved.format]?.label ?? saved.format,
                                        date: dateFormat.format(saved.updatedAt),
                                    })}
                                </span>
                            </div>
                            <div className="saved-deck-actions">
                                <button
                                    className="btn btn-outline"
                                    onClick={async () => {
                                        if (await library.open(saved.id)) onClose();
                                    }}
                                >
                                    {t("library.open")}
                                </button>
                                <button className="danger-button" onClick={() => library.remove(saved.id)}>
                                    {t("library.deleteButton")}
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </Modal>
    );
}
