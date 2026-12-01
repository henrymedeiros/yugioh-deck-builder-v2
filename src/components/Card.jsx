import React from "react";
import { useFormat } from "../contexts/FormatContext.jsx";
import { banStatus } from "../lib/banlist.js";

const BADGES = {
    Forbidden: { label: "0", className: "ban-badge--forbidden" },
    Limited: { label: "1", className: "ban-badge--limited" },
    "Semi-Limited": { label: "2", className: "ban-badge--semi" },
};

const CardItem = ({ cardData }) => {
    const { format } = useFormat();
    const status = banStatus(cardData, format);
    const badge = BADGES[status];

    return (
        <div className="cardItem">
            <img src={cardData.imgUrl} alt="" loading="lazy" draggable={false} />
            {badge && (
                <span className={`ban-badge ${badge.className}`} title={status} aria-label={status}>
                    {badge.label}
                </span>
            )}
        </div>
    );
};

export default CardItem;
