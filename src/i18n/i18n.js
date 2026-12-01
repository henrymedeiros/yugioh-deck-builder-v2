import { messages } from "./messages.js";

/** Text for `key` in `lang`, with {placeholders} replaced by `values`. */
export function translate(lang, key, values = {}) {
    const text = messages[lang]?.[key] ?? messages.en[key] ?? key;
    return text.replace(/\{(\w+)\}/g, (match, name) => (name in values ? String(values[name]) : match));
}

/** First supported language among the browser's preferred ones. */
export function detectLanguage(languages = globalThis.navigator?.languages ?? []) {
    return languages.some((lang) => lang.toLowerCase().startsWith("pt")) ? "pt" : "en";
}
