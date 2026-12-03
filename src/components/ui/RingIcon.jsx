import React from "react";

// Same ring language as the banlist marks (BanIcon): red for something blocked
// or wrong, white for confirmations and notes.
const RED = "#e10600";
const YELLOW = "#ffd60a";
const WHITE = "#f2f2f2";

const MARKS = {
    // Rule rejections (copy limit, banlist, full zone): the banlist's "no" sign.
    blocked: (
        <>
            <circle cx="20" cy="20" r="17" fill="#111" stroke={RED} strokeWidth="4" />
            <line x1="9" y1="9" x2="31" y2="31" stroke={RED} strokeWidth="4" />
        </>
    ),
    alert: (
        <>
            <circle cx="20" cy="20" r="17" fill="#111" stroke={RED} strokeWidth="4" />
            <line x1="20" y1="10" x2="20" y2="23" stroke={YELLOW} strokeWidth="4" strokeLinecap="round" />
            <circle cx="20" cy="29.5" r="2.4" fill={YELLOW} />
        </>
    ),
    check: (
        <>
            <circle cx="20" cy="20" r="17" fill="#111" stroke={WHITE} strokeWidth="4" />
            <polyline points="12,20.5 17.5,26 28.5,14" fill="none" stroke={WHITE} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
    ),
    info: (
        <>
            <circle cx="20" cy="20" r="17" fill="#111" stroke={WHITE} strokeWidth="4" />
            <circle cx="20" cy="12.5" r="2.4" fill={WHITE} />
            <line x1="20" y1="18" x2="20" y2="29" stroke={WHITE} strokeWidth="3.5" strokeLinecap="round" />
        </>
    ),
};

/** Status mark in a ring: "blocked", "alert", "check" or "info". */
export default function RingIcon({ kind, size = 16, className = "" }) {
    return (
        <svg className={className} viewBox="0 0 40 40" width={size} height={size} aria-hidden="true" focusable="false">
            {MARKS[kind]}
        </svg>
    );
}
