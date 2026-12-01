import React, { useRef } from "react";
import { toast } from "react-toastify";
import { useDecksContext } from "../contexts/DecksContext";
import { useLoadDeck } from "../hooks/useLoadDeck";
import { DECKS_CLEARED } from "../lib/constants";
import { parseYdk, toYdk } from "../lib/ydk";
import { downloadFile } from "../utils/download";

const ids = (cards) => cards.map((card) => card.id);

function NavBar() {
    const { deck, clearDeck } = useDecksContext();
    const { loadDeck, loading } = useLoadDeck();
    const fileInputRef = useRef(null);

    function loadYdkText(text) {
        const deckIds = parseYdk(text);
        if (!deckIds) {
            toast.error("Invalid .ydk file format.");
            return;
        }
        loadDeck(deckIds);
    }

    function handleFileChange(event) {
        const file = event.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => loadYdkText(e.target.result);
        reader.readAsText(file);
    }

    function loadDemoDeck() {
        fetch("/demo.ydk")
            .then((response) => {
                if (!response.ok) throw new Error("Failed to load deck file");
                return response.text();
            })
            .then(loadYdkText)
            .catch(() => toast.error("Failed to load the demo deck."));
    }

    function openFilePicker() {
        fileInputRef.current.value = ""; // allow loading the same file twice
        fileInputRef.current.click();
    }

    function saveDeck() {
        const ydk = toYdk({ main: ids(deck.main), extra: ids(deck.extra), side: ids(deck.side) });
        downloadFile("deck.ydk", ydk);
    }

    return (
        <header id="appNavbar" className="flex w-full items-center justify-between mx-auto">
            <div className="flex items-center gap-2">
                <img className="w-30" src="/yu-gi-oh_logo.png" alt="Yu-Gi-Oh!" />
                <span> Deck Builder </span>
            </div>

            <div className="flex items-center gap-4">
                <button className="nav-button" onClick={saveDeck}>
                    Save Deck
                </button>
                <button className="nav-button" onClick={loadDemoDeck} disabled={loading}>
                    Load Demo Deck
                </button>
                <button className="nav-button" onClick={openFilePicker} disabled={loading}>
                    Load Your Deck
                </button>
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    hidden
                    accept=".ydk"
                />
                <button
                    className="nav-button"
                    onClick={() => {
                        clearDeck();
                        toast(DECKS_CLEARED);
                    }}
                >
                    Clear Decks
                </button>
            </div>
        </header>
    );
}

export default NavBar;
