import React, { useEffect, useId, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { extraDeckMonsterTypes, mainDeckTypes } from "../lib/constants";
import { fetchArchetypes } from "../lib/api";
import { FORMATS } from "../lib/banlist";
import { useFormat } from "../contexts/FormatContext";
import { useI18n } from "../i18n/useI18n.js";
import { useSearchContext } from "../contexts/SearchContext.jsx";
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
// The API takes several types separated by commas: this is "any monster".
const ANY_MONSTER = [...MAIN_MONSTER_TYPES, ...EXTRA_MONSTER_TYPES].join(",");
const KINDS = { monster: ANY_MONSTER, spell: "Spell Card", trap: "Trap Card" };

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
    const { t } = useI18n();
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
                <select aria-label={t("search.comparison", { label })} value={draft.op} onChange={(e) => update({ ...draft, op: e.target.value })}>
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
    const { t } = useI18n();
    const [showFilters, setShowFilters] = useState(() => activeFilterCount(searchParams) > 0);
    const [archetypes, setArchetypes] = useState([]);
    const archetypeListId = useId();
    const { status, total } = useSearchContext();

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
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                    <circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M11 11l3.5 3.5" stroke="currentColor" strokeWidth="1.5" />
                </svg>
                <input
                    type="search"
                    name="card-search"
                    autoComplete="off"
                    spellCheck={false}
                    placeholder={textMode === "fname" ? t("search.namePlaceholder") : t("search.textPlaceholder")}
                    aria-label={textMode === "fname" ? t("search.name") : t("search.text")}
                    value={text}
                    onChange={(e) => setParams({ [textMode]: e.target.value })}
                />
                {text && (
                    <button className="clearSearch" aria-label={t("search.clear")} onClick={() => setParams({ [textMode]: "" })}>
                        <svg viewBox="0 0 16 16" width="10" height="10" aria-hidden="true" focusable="false">
                            <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
                        </svg>
                    </button>
                )}
                {status === "done" && total != null && (
                    <span className="search-count num" title={t("search.count", { count: total })}>
                        {total}
                    </span>
                )}
                <select
                    className="search-mode"
                    aria-label={t("search.in")}
                    value={textMode}
                    onChange={(e) => {
                        const mode = e.target.value;
                        setParams({ [textMode]: "", [mode]: text, in: mode === "desc" ? "desc" : "" });
                    }}
                >
                    <option value="fname">{t("search.name")}</option>
                    <option value="desc">{t("search.text")}</option>
                </select>
            </div>

            <div className="search-toolbar">
                <div className="kind-chips" role="group" aria-label={t("search.kind")}>
                    {Object.entries(KINDS).map(([kind, value]) => (
                        <button
                            key={kind}
                            type="button"
                            className="chip"
                            aria-pressed={type === value}
                            onClick={() => changeType(type === value ? "" : value)}
                        >
                            {t(`search.kind.${kind}`)}
                        </button>
                    ))}
                </div>
                <button
                    className="chip chip-dashed"
                    aria-expanded={showFilters}
                    aria-controls="search-filters"
                    onClick={() => setShowFilters((value) => !value)}
                >
                    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" focusable="false">
                        <path d={showFilters ? "M1 5h8" : "M5 1v8M1 5h8"} stroke="currentColor" strokeWidth="1.3" />
                    </svg>
                    {t("search.filters")}
                    {filterCount > 0 && <span className="num">{filterCount}</span>}
                </button>
                <label className="sort-field">
                    <span>{t("search.sort")}</span>
                    <select value={get("sort")} onChange={(e) => setParams({ sort: e.target.value })}>
                        {Object.keys(SORT_OPTIONS).map((value) => (
                            <option key={value} value={value}>
                                {t(`search.sort.${value || "name"}`)}
                            </option>
                        ))}
                    </select>
                </label>
            </div>

            {showFilters && (
                <div id="search-filters" className="search-filters">
                    <Field label={t("search.cardType")}>
                        <select value={type} onChange={(e) => changeType(e.target.value)}>
                            <option value="">{t("search.any")}</option>
                            <option value={ANY_MONSTER}>{t("search.anyMonster")}</option>
                            <option value="Spell Card">Spell Card</option>
                            <option value="Trap Card">Trap Card</option>
                            <optgroup label={t("search.mainMonsters")}>
                                {MAIN_MONSTER_TYPES.map((cardType) => (
                                    <option key={cardType}>{cardType}</option>
                                ))}
                            </optgroup>
                            <optgroup label={t("search.extraMonsters")}>
                                {EXTRA_MONSTER_TYPES.map((cardType) => (
                                    <option key={cardType}>{cardType}</option>
                                ))}
                            </optgroup>
                        </select>
                    </Field>

                    <Field label={t(type === "Spell Card" ? "search.spellType" : type === "Trap Card" ? "search.trapType" : "search.monsterType")}>
                        <Select value={get("race")} onChange={(v) => setParams({ race: v })} placeholder={t("search.any")} options={raceOptionsFor(type)} />
                    </Field>

                    <Field label={t("search.archetype")}>
                        <input
                            list={archetypeListId}
                            value={get("archetype")}
                            placeholder={t("search.any")}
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
                            <Field label={t("search.attribute")}>
                                <Select value={get("attribute")} onChange={(v) => setParams({ attribute: v })} placeholder={t("search.any")} options={ATTRIBUTES} />
                            </Field>
                            {isLink ? (
                                <Field label={t("search.link")}>
                                    <Select value={get("link")} onChange={(v) => setParams({ link: v })} placeholder={t("search.any")} options={LINK_RATINGS} />
                                </Field>
                            ) : (
                                <Field label={t("search.level")}>
                                    <Select value={get("level")} onChange={(v) => setParams({ level: v })} placeholder={t("search.any")} options={LEVELS} />
                                </Field>
                            )}
                            <ComparisonField label="ATK" raw={searchParams.get("atk")} onChange={(v) => setParams({ atk: v })} />
                            {!isLink && <ComparisonField label="DEF" raw={searchParams.get("def")} onChange={(v) => setParams({ def: v })} />}
                            <Field label={t("search.scale")}>
                                <Select value={get("scale")} onChange={(v) => setParams({ scale: v })} placeholder={t("search.any")} options={SCALES} />
                            </Field>
                        </>
                    )}

                    <label className="legal-filter">
                        <input
                            type="checkbox"
                            checked={get("legal") === "1"}
                            onChange={(e) => setParams({ legal: e.target.checked ? "1" : "" })}
                        />
                        {t("search.legal", { format: FORMATS[format].label })}
                    </label>

                    <button className="clear-filters" onClick={() => setSearchParams(new URLSearchParams(), { replace: true })}>
                        {t("search.clearAll")}
                    </button>
                </div>
            )}
        </div>
    );
};

export default Search;
