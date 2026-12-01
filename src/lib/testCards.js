// Builders for card objects used by the unit tests.
let nextId = 1000;

export function makeCard(overrides = {}) {
    const id = overrides.id ?? nextId++;
    return {
        id,
        name: `Card ${id}`,
        type: "Effect Monster",
        frameType: "effect",
        humanReadableCardType: "Effect Monster",
        race: "Warrior",
        level: 4,
        atk: 1000,
        def: 1000,
        banlist: {},
        formats: ["TCG", "OCG"],
        prices: {},
        ...overrides,
    };
}

export const spell = (overrides = {}) =>
    makeCard({ type: "Spell Card", frameType: "spell", race: "Normal", level: undefined, atk: undefined, def: undefined, ...overrides });

export const trap = (overrides = {}) =>
    makeCard({ type: "Trap Card", frameType: "trap", race: "Normal", level: undefined, atk: undefined, def: undefined, ...overrides });

export const extraMonster = (frameType = "xyz", overrides = {}) =>
    makeCard({ type: "XYZ Monster", frameType, ...overrides });

export function copies(card, count) {
    return Array.from({ length: count }, () => card);
}
