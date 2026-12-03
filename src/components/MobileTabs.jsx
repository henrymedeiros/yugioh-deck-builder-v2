import React from "react";
import { useDecksContext } from "../contexts/DecksContext.jsx";
import { useI18n } from "../i18n/useI18n.js";

// Phone layout: one panel at a time, switched from a bar at the bottom (within
// thumb reach). Hidden on wider screens, where the three panels sit side by side.
const TABS = [
    {
        id: "deck",
        panel: "deck-panel",
        icon: (
            <path d="M5 4.5h9.5v13H5z M8 2h9.5v13" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        ),
    },
    {
        id: "search",
        panel: "card-search",
        icon: (
            <>
                <circle cx="9" cy="9" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
                <path d="M13 13l4.5 4.5" stroke="currentColor" strokeWidth="1.5" />
            </>
        ),
    },
    {
        id: "card",
        panel: "card-info",
        icon: (
            <>
                <rect x="5" y="2.5" width="10" height="15" fill="none" stroke="currentColor" strokeWidth="1.5" />
                <rect x="7.5" y="5" width="5" height="4.5" fill="currentColor" />
            </>
        ),
    },
];

export default function MobileTabs({ active, onChange }) {
    const { deck } = useDecksContext();
    const { t } = useI18n();
    return (
        <nav className="mobile-tabs" aria-label={t("tabs.label")}>
            {TABS.map(({ id, panel, icon }) => (
                <button
                    key={id}
                    type="button"
                    aria-controls={panel}
                    aria-current={id === active ? "page" : undefined}
                    onClick={() => onChange(id)}
                >
                    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
                        {icon}
                    </svg>
                    <span>{t(`tabs.${id}`)}</span>
                    {/* The Main Deck count, so adding from the search tab visibly lands somewhere. */}
                    {id === "deck" && <span className="mobile-tab-count num">{deck.main.length}</span>}
                </button>
            ))}
        </nav>
    );
}
