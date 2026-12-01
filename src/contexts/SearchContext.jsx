import React, { createContext, useContext, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { useCardSearch } from "../hooks/useCardSearch.js";
import { useDebounce } from "../hooks/hooks.js";

const SearchContext = createContext();

// Params that are not filters (older links had pagination in the URL).
const IGNORED_PARAMS = ["num", "offset"];

/** Search results for the filters in the URL. */
export function SearchProvider({ children }) {
    const [searchParams] = useSearchParams();
    const filters = useMemo(() => {
        const params = new URLSearchParams(searchParams);
        IGNORED_PARAMS.forEach((name) => params.delete(name));
        params.sort();
        return params.toString();
    }, [searchParams]);

    const query = useDebounce(filters, 350);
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
