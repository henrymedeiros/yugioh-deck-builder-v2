import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { DEFAULT_VENDOR, VENDORS } from "../lib/prices.js";
import { LANGUAGES } from "../i18n/messages.js";
import { detectLanguage } from "../i18n/i18n.js";

const PreferencesContext = createContext();
const KEY = "ydb:prefs";

function readPrefs() {
    try {
        return JSON.parse(localStorage.getItem(KEY)) ?? {};
    } catch {
        return {};
    }
}

/** Per-browser choices that aren't part of a deck: price store and language. */
export function PreferencesProvider({ children }) {
    const [prefs, setPrefs] = useState(() => {
        const saved = readPrefs();
        return {
            vendor: saved.vendor in VENDORS ? saved.vendor : DEFAULT_VENDOR,
            lang: saved.lang in LANGUAGES ? saved.lang : detectLanguage(),
        };
    });

    useEffect(() => {
        document.documentElement.lang = prefs.lang === "pt" ? "pt-BR" : "en";
        try {
            localStorage.setItem(KEY, JSON.stringify(prefs));
        } catch {
            // storage blocked: the choice just isn't remembered
        }
    }, [prefs]);

    const value = useMemo(
        () => ({
            ...prefs,
            setVendor: (vendor) => setPrefs((p) => ({ ...p, vendor })),
            setLang: (lang) => setPrefs((p) => ({ ...p, lang })),
        }),
        [prefs]
    );
    return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
    const context = useContext(PreferencesContext);
    if (!context) throw new Error("usePreferences must be used within a PreferencesProvider");
    return context;
}
