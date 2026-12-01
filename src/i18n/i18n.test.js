import { describe, expect, it } from "vitest";
import { detectLanguage, translate } from "./i18n.js";
import { messages } from "./messages.js";

describe("translate", () => {
    it("fills in values", () => {
        expect(translate("en", "rule.zoneFull", { zone: "Main Deck" })).toBe("Main Deck is full!");
        expect(translate("pt", "rule.zoneFull", { zone: "Deck Principal" })).toBe("Deck Principal está cheio!");
    });

    it("falls back to English, then to the key", () => {
        expect(translate("xx", "nav.save")).toBe("Save");
        expect(translate("pt", "missing.key")).toBe("missing.key");
    });
});

describe("messages", () => {
    it("has every English key in Portuguese and the same placeholders", () => {
        const placeholders = (text) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
        for (const [key, text] of Object.entries(messages.en)) {
            expect(messages.pt, key).toHaveProperty([key]);
            expect(placeholders(messages.pt[key]), key).toEqual(placeholders(text));
        }
    });
});

describe("detectLanguage", () => {
    it("uses Portuguese for any pt-* browser language, English otherwise", () => {
        expect(detectLanguage(["pt-BR", "en"])).toBe("pt");
        expect(detectLanguage(["en-US"])).toBe("en");
        expect(detectLanguage([])).toBe("en");
    });
});
