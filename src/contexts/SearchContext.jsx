import React, { createContext, useContext } from "react";
import { useSearchParams } from "react-router-dom";
import { useCardSearch } from "../hooks/useCardSearch.js";
import { useDebounce } from "../hooks/hooks.js";
import { buildApiQuery } from "../lib/filters.js";
import { useFormat } from "./FormatContext.jsx";

const SearchContext = createContext();

/** Search results for the filters in the URL. */
export function SearchProvider({ children }) {
    const [searchParams] = useSearchParams();
    const { format } = useFormat();
    const query = useDebounce(buildApiQuery(searchParams.toString(), format), 350);
    const search = useCardSearch(query);

    return <SearchContext.Provider value={search}>{children}</SearchContext.Provider>;
}

export function useSearchContext() {
    const context = useContext(SearchContext);
    if (!context) {
        throw new Error("useSearchContext must be used within a SearchProvider");
    }
    return context;
}
