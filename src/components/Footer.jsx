import React from "react";
import { useI18n } from "../i18n/useI18n.js";
import { LANGUAGES } from "../i18n/messages.js";

function Footer() {
    const { t, lang, setLang } = useI18n();
    return (
        <footer className="app-footer text-[12px]">
            <span>
                {t("footer.by")}{" "}
                <a href="https://github.com/henrymedeiros" target="_blank" rel="noreferrer" className="hover-link">
                    Henry Medeiros
                </a>{" "}
                | {t("footer.api")}{" "}
                <a href="https://ygoprodeck.com/" target="_blank" rel="noreferrer" className="hover-link">
                    YGOPRODeck
                </a>
            </span>
            <label className="language-select">
                {t("app.language")}:{" "}
                <select value={lang} onChange={(e) => setLang(e.target.value)}>
                    {Object.entries(LANGUAGES).map(([key, label]) => (
                        <option key={key} value={key}>
                            {label}
                        </option>
                    ))}
                </select>
            </label>
        </footer>
    );
}

export default Footer;
