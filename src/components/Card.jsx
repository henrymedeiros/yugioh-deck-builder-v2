import React from "react";
import { useFormat } from "../contexts/FormatContext.jsx";
import { banStatus } from "../lib/banlist.js";
import { useI18n } from "../i18n/useI18n.js";
import BanIcon from "./BanIcon.jsx";

const MARKED = new Set(["Forbidden", "Limited", "Semi-Limited"]);

const CardItem = ({ cardData }) => {
    const { format } = useFormat();
    const { t } = useI18n();
    const status = banStatus(cardData, format);

    return (
        <div className="cardItem">
            <img src={cardData.imgUrl} alt="" width="421" height="614" loading="lazy" draggable={false} />
            {MARKED.has(status) && (
                <span className="ban-badge" title={t(`ban.${status}`)} aria-hidden="true">
                    <BanIcon status={status} />
                </span>
            )}
        </div>
    );
};

export default CardItem;
