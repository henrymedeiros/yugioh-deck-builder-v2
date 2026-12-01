import React from "react";
import { useSearchParams } from "react-router-dom";
import { allCardTypes, ATTRIBUTES, LEVELS } from "../lib/constants";

/** Search bar and filters. They only write the URL; SearchProvider fetches. */
const Search = () => {
    const [searchParams, setSearchParams] = useSearchParams();

    const fname = searchParams.get("fname") || "";
    const level = searchParams.get("level") || "";
    const attribute = searchParams.get("attribute") || "";
    const type = searchParams.get("type") || "";

    const handleSearchParamChange = (paramName, value) => {
        setSearchParams(
            (prev) => {
                const newParams = new URLSearchParams(prev);
                newParams.delete("num");
                newParams.delete("offset");
                if (value) newParams.set(paramName, value);
                else newParams.delete(paramName);
                return newParams;
            },
            { replace: true }
        );
    };

    const handleClearFilters = () => setSearchParams(new URLSearchParams(), { replace: true });

    return (
        <div className="Search">
            <div className="searchBar">
                <input
                    type="text"
                    placeholder="Enter a card name..."
                    aria-label="Card name"
                    value={fname}
                    onChange={(e) => handleSearchParamChange("fname", e.target.value)}
                />
                {fname && (
                    <button className="clearSearch" aria-label="Clear card name" onClick={() => handleSearchParamChange("fname", "")}>
                        X
                    </button>
                )}
            </div>

            <div className="search-filters">
                Filters:
                <div className="filters-container">
                    <div className="filters-container-1">
                        <div className="card-type-filter filter-option">
                            Type:
                            <select
                                name="filterType"
                                value={type}
                                onChange={(e) => handleSearchParamChange("type", e.target.value)}
                            >
                                <option value="">All Types</option>
                                {Object.values(allCardTypes).map((type) => (
                                    <option key={type} value={type}>
                                        {type}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <button onClick={handleClearFilters}>Clear Filters</button>
                    </div>
                    <div className="filters-container-2">
                        {type.toLowerCase().includes("monster") && (
                            <>
                                <div className="level-filter filter-option">
                                    Level:
                                    <select
                                        name="filterLevel"
                                        value={level}
                                        onChange={(e) => handleSearchParamChange("level", e.target.value)}
                                    >
                                        <option value="">Any Level</option>
                                        {LEVELS.map((level) => (
                                            <option key={level} value={level}>
                                                {level}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="attribute-filter filter-option">
                                    Attribute:
                                    <select
                                        name="filterAttribute"
                                        value={attribute}
                                        onChange={(e) => handleSearchParamChange("attribute", e.target.value)}
                                    >
                                        <option value="">Any Attribute</option>
                                        {ATTRIBUTES.map((attr) => (
                                            <option key={attr} value={attr}>
                                                {attr}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Search;
