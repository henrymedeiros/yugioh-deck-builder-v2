import React, { useEffect, useId, useRef, useState } from "react";
import { useI18n } from "../../i18n/useI18n.js";

// Set while <ConfirmHost /> is mounted; it shows one question at a time.
let show = null;

/**
 * Asks a yes/no question in the app's own dialog instead of window.confirm.
 * Options: { title, message, confirmLabel, danger }. Resolves to true or false.
 */
export function confirmDialog(options) {
    if (!show) return Promise.resolve(window.confirm(options.message));
    return new Promise((resolve) => show({ ...options, resolve }));
}

/** Renders the dialog for confirmDialog(). Mount it once, in App. */
export default function ConfirmHost() {
    const { t } = useI18n();
    const [request, setRequest] = useState(null);
    const requestRef = useRef(null);
    const dialogRef = useRef(null);
    const cancelRef = useRef(null);
    const titleId = useId();
    const messageId = useId();

    function answer(result) {
        requestRef.current?.resolve(result);
        requestRef.current = null;
        setRequest(null);
    }

    useEffect(() => {
        show = (next) => {
            requestRef.current?.resolve(false); // a newer question replaces an unanswered one
            requestRef.current = next;
            setRequest(next);
        };
        return () => {
            show = null;
        };
    }, []);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (request && !dialog.open) {
            dialog.showModal();
            cancelRef.current?.focus(); // the safe choice has focus, so Enter doesn't destroy anything
        }
        if (!request && dialog.open) dialog.close();
    }, [request]);

    return (
        <dialog
            ref={dialogRef}
            className="modal confirm-dialog"
            role="alertdialog"
            aria-labelledby={titleId}
            aria-describedby={messageId}
            onCancel={(e) => {
                e.preventDefault();
                answer(false);
            }}
            onClick={(e) => {
                if (e.target === dialogRef.current) answer(false); // click on the backdrop
            }}
        >
            {request && (
                <div className="modal-body">
                    <h2 id={titleId}>{request.title}</h2>
                    <p id={messageId}>{request.message}</p>
                    <div className="confirm-actions">
                        <button ref={cancelRef} type="button" className="btn btn-outline" onClick={() => answer(false)}>
                            {t("confirm.cancel")}
                        </button>
                        <button
                            type="button"
                            className={request.danger ? "danger-button danger-button--solid" : "btn btn-primary"}
                            onClick={() => answer(true)}
                        >
                            {request.confirmLabel}
                        </button>
                    </div>
                </div>
            )}
        </dialog>
    );
}
