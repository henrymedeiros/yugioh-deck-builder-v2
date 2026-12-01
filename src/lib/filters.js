// Search filters. They live in the URL with the YGOPRODeck API names
// (fname, desc, type, race, ...) plus a few UI-only params.

export const MONSTER_RACES = [
    "Aqua", "Beast", "Beast-Warrior", "Creator-God", "Cyberse", "Dinosaur", "Divine-Beast", "Dragon",
    "Fairy", "Fiend", "Fish", "Illusion", "Insect", "Machine", "Plant", "Psychic", "Pyro", "Reptile",
    "Rock", "Sea Serpent", "Spellcaster", "Thunder", "Warrior", "Winged Beast", "Wyrm", "Zombie",
];
export const SPELL_RACES = ["Normal", "Field", "Equip", "Continuous", "Quick-Play", "Ritual"];
export const TRAP_RACES = ["Normal", "Continuous", "Counter"];

export const ATTRIBUTES = ["DARK", "DIVINE", "EARTH", "FIRE", "LIGHT", "WATER", "WIND"];
export const LEVELS = Array.from({ length: 14 }, (_, i) => i); // 0-13 (levels and ranks)
export const LINK_RATINGS = [1, 2, 3, 4, 5, 6];
export const SCALES = Array.from({ length: 14 }, (_, i) => i); // 0-13

export const SORT_OPTIONS = {
    "": "Name",
    new: "Newest",
    atk: "ATK",
    def: "DEF",
    level: "Level",
};

export const COMPARISONS = { gte: "≥", eq: "=", lte: "≤" };

/** Params that are not filters: the search text, sorting and old pagination. */
const NOT_FILTERS = new Set(["fname", "desc", "in", "sort", "num", "offset"]);
// "in" tells if the text searches names or card text; "legal" is the format checkbox.
const UI_ONLY = new Set(["legal", "in", "num", "offset"]);

/** "gte2500" -> { op: "gte", value: "2500" }; "1800" -> { op: "eq", ... }. */
export function parseComparison(raw) {
    const match = /^(gte|lte|gt|lt)?(\d*)$/.exec(raw ?? "");
    if (!match || raw == null) return { op: "gte", value: "" };
    return { op: match[1] ?? "eq", value: match[2] };
}

export function formatComparison(op, value) {
    if (!/^\d+$/.test(String(value))) return "";
    return op === "eq" ? String(value) : `${op}${value}`;
}

export function raceOptionsFor(type) {
    if (type === "Spell Card") return SPELL_RACES;
    if (type === "Trap Card") return TRAP_RACES;
    return MONSTER_RACES;
}

/**
 * Query string sent to the API for the params in the URL. "legal=1" becomes
 * the API format of the deck format, so the results follow the format picker.
 * Returns "" when there is nothing to search for.
 */
export function buildApiQuery(urlQuery, format) {
    const params = new URLSearchParams(urlQuery);
    const apiParams = new URLSearchParams();
    for (const [key, value] of params) {
        if (!UI_ONLY.has(key) && value !== "") apiParams.append(key, value);
    }
    const hasSearch = [...apiParams.keys()].some((key) => key !== "sort");
    if (!hasSearch) return "";
    if (params.get("legal") === "1") apiParams.set("format", format);
    apiParams.sort();
    return apiParams.toString();
}

/** Number of filters set, shown on the Filters button. */
export function activeFilterCount(params) {
    return [...params.keys()].filter((key) => !NOT_FILTERS.has(key)).length;
}
