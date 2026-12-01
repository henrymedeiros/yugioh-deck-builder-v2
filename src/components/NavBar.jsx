import React, { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { useDecksContext } from "../contexts/DecksContext";
import { useDeckLibrary } from "../hooks/useDeckLibrary";
import { useLoadDeck } from "../hooks/useLoadDeck";
import { DECKS_CLEARED } from "../lib/constants";
import { parseYdk, toYdk } from "../lib/ydk";
import { downloadFile } from "../utils/download";
import Menu from "./ui/Menu.jsx";
import MyDecksModal from "./MyDecksModal.jsx";
import TestHandModal from "./TestHandModal.jsx";
import ProbabilityModal from "./ProbabilityModal.jsx";

const ids = (cards) => cards.map((card) => card.id);

/** File name safe version of the deck name. */
const fileName = (name) => (name.trim() || "deck").replace(/[\\/:*?"<>|]+/g, "_");

function NavBar() {
    const { deck, deckInfo, setDeckInfo, clearDeck } = useDecksContext();
    const { loadDeck, loading } = useLoadDeck();
    const library = useDeckLibrary();
    const [myDecksOpen, setMyDecksOpen] = useState(false);
    // Which tool modal is open: "hand", "odds" or null.
    const [tool, setTool] = useState(null);
    const fileInputRef = useRef(null);

    // Ctrl+S / Cmd+S saves the deck.
    const saveRef = useRef(library.save);
    saveRef.current = library.save;
    useEffect(() => {
        const onKeyDown = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
                e.preventDefault();
                saveRef.current();
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, []);

    function loadYdkText(text, name) {
        const deckIds = parseYdk(text);
        if (!deckIds) {
            toast.error("Invalid .ydk file format.");
            return;
        }
        if (!library.confirmDiscard()) return;
        setDeckInfo({ name, savedId: null });
        loadDeck(deckIds);
    }

    function handleFileChange(event) {
        const file = event.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => loadYdkText(e.target.result, file.name.replace(/\.ydk$/i, ""));
        reader.readAsText(file);
    }

    function loadDemoDeck() {
        fetch("/demo.ydk")
            .then((response) => {
                if (!response.ok) throw new Error("Failed to load deck file");
                return response.text();
            })
            .then((text) => loadYdkText(text, "Demo deck"))
            .catch(() => toast.error("Failed to load the demo deck."));
    }

    function openFilePicker() {
        fileInputRef.current.value = ""; // allow loading the same file twice
        fileInputRef.current.click();
    }

    function exportYdk() {
        const ydk = toYdk({ main: ids(deck.main), extra: ids(deck.extra), side: ids(deck.side) });
        downloadFile(`${fileName(deckInfo.name)}.ydk`, ydk);
    }

    const fileItems = [
        { label: "Import .ydk file", onSelect: openFilePicker, disabled: loading },
        { label: "Export .ydk file", onSelect: exportYdk },
        { label: "Load demo deck", onSelect: loadDemoDeck, disabled: loading },
        {
            label: "Clear deck",
            onSelect: () => {
                clearDeck();
                toast(DECKS_CLEARED);
            },
        },
    ];

    const toolItems = [
        { label: "Test hand", onSelect: () => setTool("hand") },
        { label: "Probability calculator", onSelect: () => setTool("odds") },
    ];

    return (
        <header id="appNavbar" className="flex w-full items-center justify-between gap-4 mx-auto">
            <div className="flex items-center gap-2 shrink-0">
                <img className="w-30" src="/yu-gi-oh_logo.png" alt="Yu-Gi-Oh!" />
                <span> Deck Builder </span>
            </div>

            <input
                className="deck-name"
                value={deckInfo.name}
                placeholder="Untitled deck"
                aria-label="Deck name"
                maxLength={60}
                onChange={(e) => setDeckInfo((info) => ({ ...info, name: e.target.value }))}
            />

            <nav className="flex items-center gap-3" aria-label="Deck actions">
                <button className="nav-button" onClick={() => library.save()} title="Save (Ctrl+S)">
                    Save
                </button>
                <button
                    className="nav-button"
                    onClick={() => {
                        library.refresh();
                        setMyDecksOpen(true);
                    }}
                >
                    My Decks
                </button>
                <button className="nav-button" onClick={library.startNew}>
                    New
                </button>
                <Menu label="Tools" items={toolItems} />
                <Menu label="File" items={fileItems} />
                <input type="file" ref={fileInputRef} onChange={handleFileChange} hidden accept=".ydk" />
            </nav>

            <TestHandModal open={tool === "hand"} onClose={() => setTool(null)} />
            <ProbabilityModal open={tool === "odds"} onClose={() => setTool(null)} />
            <MyDecksModal
                open={myDecksOpen}
                onClose={() => setMyDecksOpen(false)}
                library={library}
                currentId={deckInfo.savedId}
            />
        </header>
    );
}

export default NavBar;
