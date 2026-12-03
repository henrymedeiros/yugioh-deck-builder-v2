import React, { useEffect, useState } from "react";
import { useSelectedCardContext } from "../contexts/SelectedCardContext";
import { useFormat } from "../contexts/FormatContext.jsx";
import { useI18n } from "../i18n/useI18n.js";
import { fetchCardTranslation } from "../lib/api.js";
import { banStatus, copyLimit, FORMATS } from "../lib/banlist.js";
import { isSpell, isTrap } from "../lib/cards.js";
import { cardKind, cardLevel } from "../utils/cardText.js";
import BanIcon from "./BanIcon.jsx";

/** Card name and text in the UI language, when the API has a translation. */
function useTranslatedCard(card, lang) {
    const [translation, setTranslation] = useState(null);
    useEffect(() => {
        setTranslation(null);
        if (!card || lang === "en") return;
        let current = true;
        fetchCardTranslation(card.id, lang).then((result) => current && setTranslation(result));
        return () => {
            current = false;
        };
    }, [card, lang]);
    return translation;
}

// The API sends -1 for a "?" stat (e.g. The Winged Dragon of Ra).
const stat = (value) => (value == null || value < 0 ? "?" : value);

/** ATK, DEF, Level/Rank/Link and Attribute of a monster. */
function MonsterStats({ card }) {
    const { t } = useI18n();
    const level = cardLevel(card);
    const stats = [
        ["ATK", stat(card.atk)],
        card.def != null && ["DEF", stat(card.def)],
        level && [t(level.key), level.value],
        card.attribute && [t("info.attribute"), card.attribute],
    ].filter(Boolean);
    return (
        <dl className="card-stats">
            {stats.map(([label, value]) => (
                <div key={label}>
                    <dt>{label}</dt>
                    <dd className="num">{value}</dd>
                </div>
            ))}
        </dl>
    );
}

/** "Limited in TCG: 1 copy per deck" with the banlist mark, when the card is on the list. */
function BanLine({ card }) {
    const { format } = useFormat();
    const { t } = useI18n();
    const status = banStatus(card, format);
    if (!["Forbidden", "Limited", "Semi-Limited"].includes(status)) return null;
    const label = FORMATS[format].label;
    const limit = copyLimit(card, format);
    const text =
        status === "Forbidden"
            ? t("info.banForbidden", { format: label })
            : t(limit === 1 ? "info.banOne" : "info.banMany", { status: t(`ban.${status}`), format: label, limit });
    return (
        <p className="card-ban">
            <BanIcon status={status} />
            <span>{text}</span>
        </p>
    );
}

export default function CardInfo() {
    const { selectedCard: card } = useSelectedCardContext();
    const { t, lang } = useI18n();
    const translation = useTranslatedCard(card, lang);

    if (!card) {
        return (
            <aside id="card-info" className="cardInfo card-info--empty">
                <svg width="44" height="64" viewBox="0 0 18 26" aria-hidden="true" focusable="false">
                    <rect x="0.75" y="0.75" width="16.5" height="24.5" fill="none" stroke="currentColor" strokeWidth="1" />
                    <rect x="3.5" y="4" width="11" height="9" fill="none" stroke="currentColor" strokeWidth="1" />
                </svg>
                <p>{t("info.placeholder")}</p>
            </aside>
        );
    }

    const name = translation?.name ?? card.name;
    const desc = translation?.desc ?? card.desc ?? "";
    const textLang = translation ? lang : "en";

    return (
        <aside id="card-info" className="cardInfo" aria-live="polite">
            <img className="card-art" src={card.imgUrlBig} alt={card.name} width="421" height="614" fetchPriority="high" />
            <div className="card-title">
                <h2 lang={textLang} translate={translation ? undefined : "no"}>
                    {name}
                </h2>
                {translation && translation.name !== card.name && (
                    <p lang="en" translate="no">
                        {card.name}
                    </p>
                )}
                <p>{cardKind(card)}</p>
            </div>
            {!isSpell(card) && !isTrap(card) && <MonsterStats card={card} />}
            <div className="card-desc" lang={textLang}>
                {desc.split(/\r?\n/).map((line, index) => (
                    <p key={index}>{line}</p>
                ))}
            </div>
            <div className="card-foot">
                <BanLine card={card} />
                <p className="card-id num">ID {card.id}</p>
            </div>
        </aside>
    );
}
