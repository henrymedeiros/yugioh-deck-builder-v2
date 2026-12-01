import React, { useState } from "react";
import Modal from "./ui/Modal.jsx";

/** Paste a ydke:// string or the text of a .ydk file. */
export default function ImportTextModal({ open, onClose, onImport }) {
    const [text, setText] = useState("");
    const [error, setError] = useState("");

    function submit(e) {
        e.preventDefault();
        if (onImport(text)) {
            setText("");
            setError("");
            onClose();
        } else {
            setError("This is not a ydke:// link or .ydk deck.");
        }
    }

    return (
        <Modal open={open} onClose={onClose} title="Import deck from text">
            <form onSubmit={submit} className="import-form">
                <label htmlFor="import-text">Paste a ydke:// link (EDOPro, YGO Omega, YGOPRODeck) or the content of a .ydk file:</label>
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
                    Import
                </button>
            </form>
        </Modal>
    );
}
