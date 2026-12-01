import axios from "axios";
import { toCard } from "./cards.js";
import { ZONES } from "./deckRules.js";

export const API_URL = "https://db.ygoprodeck.com/api/v7/cardinfo.php";

/** Fetches cards by id and returns a Map of id -> card. */
export async function fetchCardsByIds(ids) {
    const unique = [...new Set(ids.map(String))];
    const cardsById = new Map();
    if (unique.length === 0) return cardsById;

    let response;
    try {
        response = await axios.get(API_URL, { params: { id: unique.join(","), misc: "yes" } });
    } catch (error) {
        if (error.response?.status === 400) return cardsById; // none of the ids exist
        throw error;
    }
    for (const apiCard of response.data.data ?? []) {
        cardsById.set(apiCard.id, toCard(apiCard));
    }
    return cardsById;
}

/**
 * Turns { main, extra, side } lists of ids into a deck of cards.
 * Ids the API doesn't know are skipped and returned in `missing`.
 */
export function resolveDeck(deckIds, cardsById) {
    const deck = { main: [], extra: [], side: [] };
    const missing = [];
    for (const zone of ZONES) {
        for (const id of deckIds[zone] ?? []) {
            const card = cardsById.get(Number(id));
            if (card) deck[zone].push(card);
            else missing.push(String(id));
        }
    }
    return { deck, missing };
}

/** Fetches the cards of a deck given as lists of ids. */
export async function loadDeckFromIds(deckIds) {
    const allIds = ZONES.flatMap((zone) => deckIds[zone] ?? []);
    return resolveDeck(deckIds, await fetchCardsByIds(allIds));
}

export const PAGE_SIZE = 48;
const NO_CARDS_FOUND = "No card matching your query was found in the database.";

/**
 * Fetches one page of search results.
 * `query` is a URLSearchParams string with the filters (fname, type, ...).
 */
export async function searchCards(query, offset = 0) {
    const params = new URLSearchParams(query);
    params.set("num", PAGE_SIZE);
    params.set("offset", offset);
    params.set("misc", "yes");
    try {
        const response = await axios.get(`${API_URL}?${params}`);
        return {
            cards: (response.data.data ?? []).map(toCard),
            nextOffset: response.data.meta?.next_page_offset ?? null,
            total: response.data.meta?.total_rows ?? null,
        };
    } catch (error) {
        if (String(error.response?.data?.error ?? "").includes(NO_CARDS_FOUND)) {
            return { cards: [], nextOffset: null, total: 0 };
        }
        throw error;
    }
}

let archetypesRequest = null;

/** Names of all archetypes (fetched once per session). */
export function fetchArchetypes() {
    archetypesRequest ??= axios
        .get("https://db.ygoprodeck.com/api/v7/archetypes.php")
        .then((response) => response.data.map((item) => item.archetype_name).filter((name) => !name.includes("|")))
        .catch(() => {
            archetypesRequest = null; // try again next time
            return [];
        });
    return archetypesRequest;
}

const translations = new Map();

/**
 * Name and text of a card in another language (the API has French, German,
 * Italian and Portuguese). Null when the card has no translation.
 */
export function fetchCardTranslation(id, language) {
    const key = `${language}:${id}`;
    if (!translations.has(key)) {
        translations.set(
            key,
            axios
                .get(API_URL, { params: { id, language } })
                .then((response) => {
                    const card = response.data.data?.[0];
                    return card ? { name: card.name, desc: card.desc } : null;
                })
                .catch(() => {
                    translations.delete(key);
                    return null;
                })
        );
    }
    return translations.get(key);
}
