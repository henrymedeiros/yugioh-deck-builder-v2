// .ydk is the plain text deck format used by YGOPRO, EDOPro and YGOPRODeck:
// "#main", "#extra" and "!side" headers followed by one card id per line.

const SECTION_HEADERS = {
    "#main": "main",
    "#extra": "extra",
    "!side": "side",
};

/**
 * Parses .ydk text into lists of card ids (as strings).
 * Returns null when the text is not a .ydk file (no #main section).
 */
export function parseYdk(text) {
    const lines = String(text).split(/\r?\n/).map((line) => line.trim());
    if (!lines.includes("#main")) return null;

    const deck = { main: [], extra: [], side: [] };
    let section = null;

    for (const line of lines) {
        if (line in SECTION_HEADERS) {
            section = SECTION_HEADERS[line];
            continue;
        }
        if (!section || !/^\d+$/.test(line)) continue; // comments, blanks, junk
        deck[section].push(line);
    }
    return deck;
}

/** Serializes lists of card ids into .ydk text. */
export function toYdk({ main = [], extra = [], side = [] }) {
    const lines = ["#main", ...main, "#extra", ...extra, "!side", ...side];
    return lines.join("\n") + "\n";
}
