import React from "react";
import { cssTransition, ToastContainer } from "react-toastify";
import { useI18n } from "../../i18n/useI18n.js";
import RingIcon from "./RingIcon.jsx";

// Toast type -> ring mark.
const KINDS = { warning: "blocked", error: "alert", success: "check", info: "info" };

function ToastIcon({ type }) {
    return KINDS[type] ? <RingIcon kind={KINDS[type]} size={22} /> : null;
}

function CloseButton({ closeToast }) {
    const { t } = useI18n();
    return (
        <button type="button" className="toast-close" onClick={closeToast} aria-label={t("toast.close")}>
            <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" focusable="false">
                <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            </svg>
        </button>
    );
}

// Rises a few pixels into place; the keyframes live in globals.scss.
const Rise = cssTransition({ enter: "toast-enter", exit: "toast-exit", collapseDuration: 180 });

export default function Toasts() {
    return (
        <ToastContainer
            position="bottom-left"
            autoClose={2600}
            limit={3}
            hideProgressBar={false}
            closeOnClick
            pauseOnHover
            draggable={false}
            theme="dark"
            icon={ToastIcon}
            closeButton={CloseButton}
            transition={Rise}
        />
    );
}
