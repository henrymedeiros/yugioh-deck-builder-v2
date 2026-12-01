import React, { useState } from "react";
import Modal from "./ui/Modal.jsx";
import { useI18n } from "../i18n/useI18n.js";

/** Paste a ydke:// string or the text of a .ydk file. */
export default function ImportTextModal({ open, onClose, onImport }) {
    const { t } = useI18n();
    const [text, setText] = useState("");
    const [error, setError] = useState("");

    function submit(e) {
        e.preventDefault();
        if (onImport(text)) {
            setText("");
            setError("");
            onClose();
        } else {
            setError(t("import.invalid"));
        }
    }

    return (
        <Modal open={open} onClose={onClose} title={t("import.title")}>
            <form onSubmit={submit} className="import-form">
                <label htmlFor="import-text">{t("import.label")}</label>
                <textarea
                    id="import-text"
                    rows={6}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? "import-error" : undefined}
                    autoFocus
                />
                {error && (
                    <p id="import-error" className="text-red-400" role="alert">
                        {error}
                    </p>
                )}
                <button className="nav-button self-end" type="submit" disabled={!text.trim()}>
                    {t("import.submit")}
                </button>
            </form>
        </Modal>
    );
}
