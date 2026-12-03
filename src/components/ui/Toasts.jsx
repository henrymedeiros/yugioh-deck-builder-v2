import React from "react";
import { cssTransition, ToastContainer } from "react-toastify";
import { useI18n } from "../../i18n/useI18n.js";

// Same ring language as the banlist marks (BanIcon): red for something blocked
// or failed, white for confirmations and notes.
const RED = "#e10600";
const YELLOW = "#ffd60a";

function Ring({ color, children }) {
    return (
        <svg viewBox="0 0 40 40" width="22" height="22" aria-hidden="true" focusable="false">
            <circle cx="20" cy="20" r="17" fill="#111" stroke={color} strokeWidth="4" />
            {children}
        </svg>
    );
}

const ICONS = {
    // Rule rejections (copy limit, banlist, full zone): the banlist's "no" sign.
    warning: (
        <Ring color={RED}>
            <line x1="9" y1="9" x2="31" y2="31" stroke={RED} strokeWidth="4" />
        </Ring>
    ),
    error: (
        <Ring color={RED}>
            <line x1="20" y1="10" x2="20" y2="23" stroke={YELLOW} strokeWidth="4" strokeLinecap="round" />
            <circle cx="20" cy="29.5" r="2.4" fill={YELLOW} />
        </Ring>
    ),
    success: (
        <Ring color="#f2f2f2">
            <polyline points="12,20.5 17.5,26 28.5,14" fill="none" stroke="#f2f2f2" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </Ring>
    ),
    info: (
        <Ring color="#f2f2f2">
            <circle cx="20" cy="12.5" r="2.4" fill="#f2f2f2" />
            <line x1="20" y1="18" x2="20" y2="29" stroke="#f2f2f2" strokeWidth="3.5" strokeLinecap="round" />
        </Ring>
    ),
};

function ToastIcon({ type }) {
    return ICONS[type] ?? null;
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
