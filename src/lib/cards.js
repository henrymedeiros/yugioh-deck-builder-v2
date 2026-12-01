// Normalizes YGOPRODeck API card data into the card object used by the app.

const EXTRA_DECK_FRAMES = new Set([
    "fusion",
    "synchro",
    "xyz",
    "link",
    "fusion_pendulum",
    "synchro_pendulum",
    "xyz_pendulum",
]);

export function isExtraDeckCard(card) {
    if (card.frameType) return EXTRA_DECK_FRAMES.has(card.frameType);
    return /Fusion|Synchro|XYZ|Link/i.test(card.type ?? "");
}

export const isSpell = (card) => card.frameType === "spell" || card.type === "Spell Card";
export const isTrap = (card) => card.frameType === "trap" || card.type === "Trap Card";
export const isMonster = (card) => !isSpell(card) && !isTrap(card);

export function toCard(apiCard) {
    const image = apiCard.card_images?.[0] ?? {};
    return {
        id: apiCard.id,
        name: apiCard.name,
        desc: apiCard.desc,
        type: apiCard.type,
        frameType: apiCard.frameType,
        humanReadableCardType: apiCard.humanReadableCardType,
        race: apiCard.race,
        attribute: apiCard.attribute,
        archetype: apiCard.archetype,
        level: apiCard.level,
        linkval: apiCard.linkval,
        scale: apiCard.scale,
        atk: apiCard.atk,
        def: apiCard.def,
        typeline: apiCard.typeline,
        imgUrl: image.image_url_small,
        imgUrlBig: image.image_url,
        prices: apiCard.card_prices?.[0] ?? {},
        banlist: apiCard.banlist_info ?? {},
        formats: apiCard.misc_info?.[0]?.formats ?? null,
    };
}
