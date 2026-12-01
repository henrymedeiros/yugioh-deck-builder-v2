import React, { createContext, useContext, useMemo, useState } from "react";
import { DEFAULT_FORMAT } from "../lib/banlist.js";

const FormatContext = createContext();

/** The format (TCG, OCG, GOAT) whose banlist the deck is checked against. */
export function FormatProvider({ children }) {
    const [format, setFormat] = useState(DEFAULT_FORMAT);
    const value = useMemo(() => ({ format, setFormat }), [format]);
    return <FormatContext.Provider value={value}>{children}</FormatContext.Provider>;
}

export function useFormat() {
    const context = useContext(FormatContext);
    if (!context) throw new Error("useFormat must be used within a FormatProvider");
    return context;
}
