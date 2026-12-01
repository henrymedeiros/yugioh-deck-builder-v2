import React, { useEffect, useState } from "react";
import { useSelectedCardContext } from "../contexts/SelectedCardContext";
import { useI18n } from "../i18n/useI18n.js";
import { fetchCardTranslation } from "../lib/api.js";
import { isSpell, isTrap } from "../lib/cards.js";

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

export default function CardInfo() {
    const { selectedCard: card } = useSelectedCardContext();
    const { t, lang } = useI18n();
    const translation = useTranslatedCard(card, lang);

    if (!card) {
        return (
            <div id="card-info" className="cardInfo area p-2">
                <div className="text-center w-[90%] mx-[5%] my-[10px] py-1.5">{t("info.welcome")}</div>
                <div className="max-w-[420px] w-[65%] min-w-[180px] mx-auto my-5">
                    <img src="card_back.jpg" alt={t("info.cardBack")} />
                </div>
                <div className="w-[90%] mx-auto p-4 mt-[50px] text-sm text-center">
                    <p>{t("info.noCard")}</p>
                    <p>{t("info.start")}</p>
                </div>
            </div>
        );
    }

    const name = translation?.name ?? card.name;
    const desc = translation?.desc ?? card.desc ?? "";
    const typeline = card.typeline ? card.typeline.join("/") : `${card.race}/${card.type}`;

    return (
        <div id="card-info" className="cardInfo area p-2" aria-live="polite">
            <div className="text-center w-[90%] mx-[5%] my-[10px] py-1.5">
                <h2 lang={translation ? lang : "en"}>{name}</h2>
                {translation && translation.name !== card.name && (
                    <p className="text-xs text-white/60" lang="en">
                        {card.name}
                    </p>
                )}
            </div>

            <div className="max-w-[420px] w-[65%] min-w-[180px] mx-auto my-5">
                <img src={card.imgUrlBig} alt={card.name} />
            </div>

            <div className="text-center w-[90%] mx-[5%] my-[10px]">[{typeline}]</div>

            {!isSpell(card) && !isTrap(card) && (
                <div className="text-center w-[90%] mx-[5%] my-[10px]">
                    ATK: {card.atk ?? "?"}
                    {card.def != null && ` / DEF: ${card.def}`}
                </div>
            )}

            <div className="w-[90%] mx-auto p-4">
                <div className="text-center text-xs mb-4">ID: {card.id}</div>
                <div className="text-sm text-justify" lang={translation ? lang : "en"}>
                    {desc.split(/\r?\n/).map((line, index) => (
                        <p key={index}>{line}</p>
                    ))}
                </div>
            </div>
        </div>
    );
}
