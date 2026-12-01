import React from "react";

const CardItem = ({ cardData, index, onClick = () => {}, onLoad }) => {
    return (
        <div className="cardItem" onClick={() => onClick(index)}>
            <img src={cardData.imgUrl} alt={cardData.name} onLoad={onLoad} loading="lazy" />
        </div>
    );
};

export default CardItem;
