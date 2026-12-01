import React, { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { useDecksContext } from "../contexts/DecksContext";
import { useDeckLibrary } from "../hooks/useDeckLibrary";
import { useLoadDeck } from "../hooks/useLoadDeck";
import { DECKS_CLEARED } from "../lib/constants";
import { toYdk } from "../lib/ydk";
import { encodeYdke, parseDeckText, readShareHash, shareUrl, toTextList } from "../lib/share";
import { copyText } from "../utils/clipboard";
import { renderDeckImage } from "../lib/deckImage";
import { FORMATS } from "../lib/banlist";
import { useFormat } from "../contexts/FormatContext";
import { downloadFile } from "../utils/download";
import Menu from "./ui/Menu.jsx";
import MyDecksModal from "./MyDecksModal.jsx";
import TestHandModal from "./TestHandModal.jsx";
import ProbabilityModal from "./ProbabilityModal.jsx";
import ImportTextModal from "./ImportTextModal.jsx";

const ids = (cards) => cards.map((card) => card.id);
const deckIds = (deck) => ({ main: ids(deck.main), extra: ids(deck.extra), side: ids(deck.side) });

/** File name safe version of the deck name. */
const fileName = (name) => (name.trim() || "deck").replace(/[\\/:*?"<>|]+/g, "_");

function NavBar() {
    const { deck, deckInfo, setDeckInfo, clearDeck } = useDecksContext();
    const { loadDeck, loading } = useLoadDeck();
    const library = useDeckLibrary();
    const { format } = useFormat();
    const [renderingImage, setRenderingImage] = useState(false);
    const [myDecksOpen, setMyDecksOpen] = useState(false);
    // Which tool modal is open: "hand", "odds", "import" or null.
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

    /** Loads a deck pasted or read as ydke:// or .ydk text. Returns false if the text isn't a deck. */
    function loadDeckText(text, name) {
        const parsed = parseDeckText(text);
        if (!parsed) return false;
        if (library.confirmDiscard()) {
            setDeckInfo({ name, savedId: null });
            loadDeck(parsed);
        }
        return true;
    }

    function loadYdkText(text, name) {
        if (!loadDeckText(text, name)) toast.error("Invalid .ydk file format.");
    }

    // A share link opened in a tab where the app is already running.
    const latestRef = useRef(null);
    latestRef.current = { loadDeck, library, setDeckInfo };
    useEffect(() => {
        const onHashChange = () => {
            const shared = readShareHash(window.location.hash);
            if (!shared) return;
            window.history.replaceState(null, "", window.location.pathname + window.location.search);
            const { loadDeck, library, setDeckInfo } = latestRef.current;
            if (!library.confirmDiscard()) return;
            setDeckInfo({ name: shared.name, savedId: null });
            loadDeck(shared.ids);
        };
        window.addEventListener("hashchange", onHashChange);
        return () => window.removeEventListener("hashchange", onHashChange);
    }, []);

    async function copy(text, what) {
        if (await copyText(text)) toast.success(`${what} copied.`);
        else toast.error("Could not copy to the clipboard.");
    }

    const isEmpty = deck.main.length + deck.extra.length + deck.side.length === 0;

    async function downloadImage() {
        setRenderingImage(true);
        try {
            const subtitle = [
                FORMATS[format].label,
                `${deck.main.length} main`,
                `${deck.extra.length} extra`,
                `${deck.side.length} side`,
            ].join(" · ");
            const blob = await renderDeckImage(deck, { name: deckInfo.name, subtitle });
            downloadFile(`${fileName(deckInfo.name)}.png`, blob);
        } catch {
            toast.error("Could not create the image.");
        } finally {
            setRenderingImage(false);
        }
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
        const ydk = toYdk(deckIds(deck));
        downloadFile(`${fileName(deckInfo.name)}.ydk`, ydk);
    }

    const fileItems = [
        { label: "Import .ydk file", onSelect: openFilePicker, disabled: loading },
        { label: "Import from text (ydke://)", onSelect: () => setTool("import"), disabled: loading },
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

    const shareItems = [
        { label: "Copy share link", onSelect: () => copy(shareUrl(deckIds(deck), deckInfo.name), "Share link"), disabled: isEmpty },
        { label: "Copy ydke:// (EDOPro, Omega)", onSelect: () => copy(encodeYdke(deckIds(deck)), "ydke:// link"), disabled: isEmpty },
        { label: "Copy card list (text)", onSelect: () => copy(toTextList(deck, deckInfo.name), "Card list"), disabled: isEmpty },
        { label: renderingImage ? "Creating image..." : "Download image (.png)", onSelect: downloadImage, disabled: isEmpty || renderingImage },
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
                <Menu label="Share" items={shareItems} />
                <Menu label="Tools" items={toolItems} />
                <Menu label="File" items={fileItems} />
                <input type="file" ref={fileInputRef} onChange={handleFileChange} hidden accept=".ydk" />
            </nav>

            <TestHandModal open={tool === "hand"} onClose={() => setTool(null)} />
            <ProbabilityModal open={tool === "odds"} onClose={() => setTool(null)} />
            <ImportTextModal
                open={tool === "import"}
                onClose={() => setTool(null)}
                onImport={(text) => loadDeckText(text, "Imported deck")}
            />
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
