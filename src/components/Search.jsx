import React, { useEffect, useId, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { extraDeckMonsterTypes, mainDeckTypes } from "../lib/constants";
import { fetchArchetypes } from "../lib/api";
import { FORMATS } from "../lib/banlist";
import { useFormat } from "../contexts/FormatContext";
import {
    activeFilterCount,
    ATTRIBUTES,
    COMPARISONS,
    formatComparison,
    LEVELS,
    LINK_RATINGS,
    parseComparison,
    raceOptionsFor,
    SCALES,
    SORT_OPTIONS,
} from "../lib/filters";

const MAIN_MONSTER_TYPES = Object.values(mainDeckTypes).filter((type) => type.includes("Monster"));
const EXTRA_MONSTER_TYPES = Object.values(extraDeckMonsterTypes);

function Field({ label, children }) {
    const id = useId();
    return (
        <div className="filter-field">
            <label htmlFor={id}>{label}</label>
            {React.cloneElement(children, { id })}
        </div>
    );
}

function Select({ value, onChange, placeholder, options, ...props }) {
    return (
        <select value={value} onChange={(e) => onChange(e.target.value)} {...props}>
            <option value="">{placeholder}</option>
            {options.map((option) => (
                <option key={option} value={option}>
                    {option}
                </option>
            ))}
        </select>
    );
}

/** ATK/DEF filter: comparison (≥ = ≤) plus a number, stored as "gte2500". */
function ComparisonField({ label, raw, onChange }) {
    const [draft, setDraft] = useState(() => parseComparison(raw));
    const labelId = useId();
    // Follow changes made elsewhere (e.g. "Clear all"), but keep a chosen
    // comparison while the number is still empty.
    useEffect(() => {
        if (formatComparison(draft.op, draft.value) !== (raw ?? "")) setDraft(parseComparison(raw));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [raw]);

    function update(next) {
        setDraft(next);
        onChange(formatComparison(next.op, next.value));
    }

    return (
        <div className="filter-field">
            <span id={labelId}>{label}</span>
            <div className="comparison" role="group" aria-labelledby={labelId}>
                <select aria-label={`${label} comparison`} value={draft.op} onChange={(e) => update({ ...draft, op: e.target.value })}>
                    {Object.entries(COMPARISONS).map(([key, symbol]) => (
                        <option key={key} value={key}>
                            {symbol}
                        </option>
                    ))}
                </select>
                <input
                    type="number"
                    min="0"
                    step="100"
                    inputMode="numeric"
                    aria-label={label}
                    value={draft.value}
                    onChange={(e) => update({ ...draft, value: e.target.value })}
                />
            </div>
        </div>
    );
}

/** Search bar and filters. They only write the URL; SearchProvider fetches. */
const Search = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const { format } = useFormat();
    const [showFilters, setShowFilters] = useState(() => activeFilterCount(searchParams) > 0);
    const [archetypes, setArchetypes] = useState([]);
    const archetypeListId = useId();

    const get = (name) => searchParams.get(name) || "";
    const textMode = get("in") === "desc" ? "desc" : "fname";
    const text = get(textMode);
    const type = get("type");
    const isSpellOrTrap = type === "Spell Card" || type === "Trap Card";
    const isLink = type === "Link Monster";
    const filterCount = activeFilterCount(searchParams);

    useEffect(() => {
        if (showFilters && archetypes.length === 0) fetchArchetypes().then(setArchetypes);
    }, [showFilters, archetypes.length]);

    function setParams(changes) {
        setSearchParams(
            () => {
                // Read the real URL: react-router's `prev` misses an update made
                // a moment earlier, which dropped one of two quick changes.
                const params = new URLSearchParams(window.location.search);
                params.delete("num");
                params.delete("offset");
                for (const [name, value] of Object.entries(changes)) {
                    if (value) params.set(name, value);
                    else params.delete(name);
                }
                return params;
            },
            { replace: true }
        );
    }

    function changeType(value) {
        // Drop filters that don't apply to the new card type.
        const spellOrTrap = value === "Spell Card" || value === "Trap Card";
        setParams({
            type: value,
            race: raceOptionsFor(value).includes(get("race")) ? get("race") : "",
            ...(spellOrTrap && { attribute: "", level: "", link: "", scale: "", atk: "", def: "" }),
        });
    }

    return (
        <div className="Search">
            <div className="searchBar">
                <select
                    className="search-mode"
                    aria-label="Search in"
                    value={textMode}
                    onChange={(e) => {
                        const mode = e.target.value;
                        setParams({ [textMode]: "", [mode]: text, in: mode === "desc" ? "desc" : "" });
                    }}
                >
                    <option value="fname">Name</option>
                    <option value="desc">Card text</option>
                </select>
                <input
                    type="search"
                    placeholder={textMode === "fname" ? "Search card names..." : "Search card text..."}
                    aria-label={textMode === "fname" ? "Card name" : "Card text"}
                    value={text}
                    onChange={(e) => setParams({ [textMode]: e.target.value })}
                />
                {text && (
                    <button className="clearSearch" aria-label="Clear search" onClick={() => setParams({ [textMode]: "" })}>
                        ✕
                    </button>
                )}
            </div>

            <div className="search-toolbar">
                <button
                    className="filters-toggle"
                    aria-expanded={showFilters}
                    aria-controls="search-filters"
                    onClick={() => setShowFilters((value) => !value)}
                >
                    Filters{filterCount > 0 && ` (${filterCount})`} {showFilters ? "▴" : "▾"}
                </button>
                <label className="sort-field">
                    Sort:{" "}
                    <select value={get("sort")} onChange={(e) => setParams({ sort: e.target.value })}>
                        {Object.entries(SORT_OPTIONS).map(([value, label]) => (
                            <option key={value} value={value}>
                                {label}
                            </option>
                        ))}
                    </select>
                </label>
            </div>

            {showFilters && (
                <div id="search-filters" className="search-filters">
                    <Field label="Card type">
                        <select value={type} onChange={(e) => changeType(e.target.value)}>
                            <option value="">Any</option>
                            <option value="Spell Card">Spell Card</option>
                            <option value="Trap Card">Trap Card</option>
                            <optgroup label="Main Deck monsters">
                                {MAIN_MONSTER_TYPES.map((t) => (
                                    <option key={t}>{t}</option>
                                ))}
                            </optgroup>
                            <optgroup label="Extra Deck monsters">
                                {EXTRA_MONSTER_TYPES.map((t) => (
                                    <option key={t}>{t}</option>
                                ))}
                            </optgroup>
                        </select>
                    </Field>

                    <Field label={type === "Spell Card" ? "Spell type" : type === "Trap Card" ? "Trap type" : "Monster type"}>
                        <Select value={get("race")} onChange={(v) => setParams({ race: v })} placeholder="Any" options={raceOptionsFor(type)} />
                    </Field>

                    <Field label="Archetype">
                        <input
                            list={archetypeListId}
                            value={get("archetype")}
                            placeholder="Any"
                            onChange={(e) => setParams({ archetype: e.target.value })}
                        />
                    </Field>
                    <datalist id={archetypeListId}>
                        {archetypes.map((name) => (
                            <option key={name} value={name} />
                        ))}
                    </datalist>

                    {!isSpellOrTrap && (
                        <>
                            <Field label="Attribute">
                                <Select value={get("attribute")} onChange={(v) => setParams({ attribute: v })} placeholder="Any" options={ATTRIBUTES} />
                            </Field>
                            {isLink ? (
                                <Field label="Link rating">
                                    <Select value={get("link")} onChange={(v) => setParams({ link: v })} placeholder="Any" options={LINK_RATINGS} />
                                </Field>
                            ) : (
                                <Field label="Level / Rank">
                                    <Select value={get("level")} onChange={(v) => setParams({ level: v })} placeholder="Any" options={LEVELS} />
                                </Field>
                            )}
                            <ComparisonField label="ATK" raw={searchParams.get("atk")} onChange={(v) => setParams({ atk: v })} />
                            {!isLink && <ComparisonField label="DEF" raw={searchParams.get("def")} onChange={(v) => setParams({ def: v })} />}
                            <Field label="Pendulum scale">
                                <Select value={get("scale")} onChange={(v) => setParams({ scale: v })} placeholder="Any" options={SCALES} />
                            </Field>
                        </>
                    )}

                    <label className="legal-filter">
                        <input
                            type="checkbox"
                            checked={get("legal") === "1"}
                            onChange={(e) => setParams({ legal: e.target.checked ? "1" : "" })}
                        />
                        Only cards released in {FORMATS[format].label}
                    </label>

                    <button className="clear-filters" onClick={() => setSearchParams(new URLSearchParams(), { replace: true })}>
                        Clear all
                    </button>
                </div>
            )}
        </div>
    );
};

export default Search;
