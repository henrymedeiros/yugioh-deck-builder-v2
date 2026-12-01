import { useCallback } from "react";
import { usePreferences } from "../contexts/PreferencesContext.jsx";
import { translate } from "./i18n.js";

/** `t(key, values)` in the language picked by the user. */
export function useI18n() {
    const { lang, setLang } = usePreferences();
    const t = useCallback((key, values) => translate(lang, key, values), [lang]);
    return { t, lang, setLang };
}
