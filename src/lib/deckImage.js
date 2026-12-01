// Renders a deck as a PNG image (for posting on social media or chats).
import { ZONES } from "./deckRules.js";

export const IMAGE_LAYOUT = {
    columns: 10,
    cardWidth: 100,
    cardHeight: 146,
    gap: 6,
    padding: 24,
    headerHeight: 64,
    titleHeight: 34,
    zoneGap: 16,
    footerHeight: 28,
};

const ZONE_TITLES = { main: "Main Deck", extra: "Extra Deck", side: "Side Deck" };

/** Positions of every card and zone title in the image. */
export function layoutDeckImage(deck, zoneTitles = {}) {
    const L = IMAGE_LAYOUT;
    const width = L.padding * 2 + L.columns * L.cardWidth + (L.columns - 1) * L.gap;
    const items = [];
    const titles = [];
    let y = L.padding + L.headerHeight;

    for (const zone of ZONES) {
        const cards = deck[zone];
        if (cards.length === 0) continue;
        titles.push({ text: `${zoneTitles[zone] ?? ZONE_TITLES[zone]} (${cards.length})`, x: L.padding, y });
        y += L.titleHeight;
        cards.forEach((card, i) => {
            const row = Math.floor(i / L.columns);
            const column = i % L.columns;
            items.push({ card, x: L.padding + column * (L.cardWidth + L.gap), y: y + row * (L.cardHeight + L.gap) });
        });
        const rows = Math.ceil(cards.length / L.columns);
        y += rows * L.cardHeight + (rows - 1) * L.gap + L.zoneGap;
    }

    return { width, height: y + L.footerHeight + L.padding - L.zoneGap, items, titles };
}

/**
 * The card image host doesn't send CORS headers, which would block reading
 * the canvas; images.weserv.nl serves the same images with them.
 */
export function proxiedImageUrl(url) {
    return `https://images.weserv.nl/?url=${encodeURIComponent(url.replace(/^https?:\/\//, ""))}`;
}

function loadImage(url) {
    return new Promise((resolve) => {
        const image = new Image();
        image.crossOrigin = "anonymous";
        image.onload = () => resolve(image);
        image.onerror = () => resolve(null);
        image.src = proxiedImageUrl(url);
    });
}

/** Wraps a card name inside a placeholder when its image can't load. */
function drawPlaceholder(ctx, card, x, y) {
    const L = IMAGE_LAYOUT;
    ctx.fillStyle = "#222";
    ctx.fillRect(x, y, L.cardWidth, L.cardHeight);
    ctx.fillStyle = "#fff";
    ctx.font = "11px sans-serif";
    const words = card.name.split(" ");
    let line = "";
    let lineY = y + 18;
    for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > L.cardWidth - 10 && line) {
            ctx.fillText(line, x + 5, lineY);
            line = word;
            lineY += 14;
        } else {
            line = test;
        }
    }
    ctx.fillText(line, x + 5, lineY);
}

/** Draws the deck and returns a PNG blob. */
export async function renderDeckImage(deck, { name = "", subtitle = "", zoneTitles = {}, credit = "" } = {}) {
    const L = IMAGE_LAYOUT;
    const layout = layoutDeckImage(deck, zoneTitles);
    const canvas = document.createElement("canvas");
    canvas.width = layout.width;
    canvas.height = layout.height;
    const ctx = canvas.getContext("2d");

    const urls = [...new Set(layout.items.map((item) => item.card.imgUrl).filter(Boolean))];
    const images = new Map(await Promise.all(urls.map(async (url) => [url, await loadImage(url)])));

    ctx.fillStyle = "#0b0b0b";
    ctx.fillRect(0, 0, layout.width, layout.height);

    ctx.fillStyle = "#fff";
    ctx.font = "bold 28px sans-serif";
    ctx.fillText(name.trim() || "Untitled deck", L.padding, L.padding + 28);
    ctx.font = "15px sans-serif";
    ctx.fillStyle = "#bbb";
    ctx.fillText(subtitle, L.padding, L.padding + 52);

    ctx.font = "bold 18px sans-serif";
    ctx.fillStyle = "#fff";
    for (const title of layout.titles) ctx.fillText(title.text, title.x, title.y + 22);

    for (const { card, x, y } of layout.items) {
        const image = images.get(card.imgUrl);
        if (image) ctx.drawImage(image, x, y, L.cardWidth, L.cardHeight);
        else drawPlaceholder(ctx, card, x, y);
    }

    ctx.font = "12px sans-serif";
    ctx.fillStyle = "#777";
    ctx.fillText(credit, L.padding, layout.height - L.padding + 4);

    return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}
