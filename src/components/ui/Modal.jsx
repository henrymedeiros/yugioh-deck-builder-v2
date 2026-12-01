import React, { useEffect, useRef } from "react";
import { useI18n } from "../../i18n/useI18n.js";

/**
 * Modal built on the native <dialog>, which traps focus, closes on Escape
 * and returns focus to the button that opened it.
 */
export default function Modal({ open, onClose, title, children, className = "" }) {
    const dialogRef = useRef(null);
    const { t } = useI18n();

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        if (open && !dialog.open) dialog.showModal();
        if (!open && dialog.open) dialog.close();
    }, [open]);

    return (
        <dialog
            ref={dialogRef}
            className={`modal ${className}`}
            aria-labelledby="modal-title"
            onCancel={(e) => {
                e.preventDefault();
                onClose();
            }}
            onClick={(e) => {
                if (e.target === dialogRef.current) onClose(); // click on the backdrop
            }}
        >
            {open && (
                <div className="modal-body">
                    <header className="modal-header">
                        <h2 id="modal-title">{title}</h2>
                        <button className="modal-close" onClick={onClose} aria-label={t("modal.close")}>
                            ✕
                        </button>
                    </header>
                    {children}
                </div>
            )}
        </dialog>
    );
}
