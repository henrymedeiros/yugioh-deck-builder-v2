import React, { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { useDecksContext } from "../contexts/DecksContext";
import { useDeckLibrary } from "../hooks/useDeckLibrary";
import { useLoadDeck } from "../hooks/useLoadDeck";
import { toYdk } from "../lib/ydk";
import { encodeYdke, parseDeckText, readShareHash, shareUrl, toTextList } from "../lib/share";
import { copyText } from "../utils/clipboard";
import { renderDeckImage } from "../lib/deckImage";
import { FORMATS } from "../lib/banlist";
import { useFormat } from "../contexts/FormatContext";
import { useI18n } from "../i18n/useI18n.js";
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
    const { t } = useI18n();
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
        if (!loadDeckText(text, name)) toast.error(t("file.invalidYdk"));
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
        if (await copyText(text)) toast.success(t("share.copied", { what: t(`share.what.${what}`) }));
        else toast.error(t("share.copyFailed"));
    }

    const isEmpty = deck.main.length + deck.extra.length + deck.side.length === 0;

    async function downloadImage() {
        setRenderingImage(true);
        try {
            const counts = { main: deck.main.length, extra: deck.extra.length, side: deck.side.length };
            const subtitle = `${FORMATS[format].label} · ${t("share.imageCounts", counts)}`;
            const blob = await renderDeckImage(deck, {
                name: deckInfo.name.trim() || t("nav.untitled"),
                subtitle,
                zoneTitles: { main: t("zone.main"), extra: t("zone.extra"), side: t("zone.side") },
                credit: t("share.imageCredit"),
            });
            downloadFile(`${fileName(deckInfo.name)}.png`, blob);
        } catch {
            toast.error(t("share.imageFailed"));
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
            .then((text) => loadYdkText(text, t("file.demoName")))
            .catch(() => toast.error(t("file.demoFailed")));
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
        { label: t("file.importYdk"), onSelect: openFilePicker, disabled: loading },
        { label: t("file.importText"), onSelect: () => setTool("import"), disabled: loading },
        { label: t("file.exportYdk"), onSelect: exportYdk },
        { label: t("file.demo"), onSelect: loadDemoDeck, disabled: loading },
        {
            label: t("file.clear"),
            onSelect: () => {
                clearDeck();
                toast(t("file.cleared"));
            },
        },
    ];

    const toolItems = [
        { label: t("tools.hand"), onSelect: () => setTool("hand") },
        { label: t("tools.odds"), onSelect: () => setTool("odds") },
    ];

    const shareItems = [
        { label: t("share.link"), onSelect: () => copy(shareUrl(deckIds(deck), deckInfo.name), "link"), disabled: isEmpty },
        { label: t("share.ydke"), onSelect: () => copy(encodeYdke(deckIds(deck)), "ydke"), disabled: isEmpty },
        { label: t("share.text"), onSelect: () => copy(toTextList(deck, deckInfo.name), "text"), disabled: isEmpty },
        {
            label: renderingImage ? t("share.imageBusy") : t("share.image"),
            onSelect: downloadImage,
            disabled: isEmpty || renderingImage,
        },
    ];

    return (
        <header id="appNavbar" className="flex w-full items-center justify-between gap-4 mx-auto">
            <div className="flex items-center gap-2 shrink-0">
                <img className="w-30" src="/yu-gi-oh_logo.png" alt="Yu-Gi-Oh!" />
                <span>{t("app.title")}</span>
            </div>

            <input
                className="deck-name"
                value={deckInfo.name}
                placeholder={t("nav.untitled")}
                aria-label={t("nav.deckName")}
                maxLength={60}
                onChange={(e) => setDeckInfo((info) => ({ ...info, name: e.target.value }))}
            />

            <nav className="flex items-center gap-3" aria-label={t("nav.actions")}>
                <button className="nav-button" onClick={() => library.save()} title={t("nav.saveTitle")}>
                    {t("nav.save")}
                </button>
                <button
                    className="nav-button"
                    onClick={() => {
                        library.refresh();
                        setMyDecksOpen(true);
                    }}
                >
                    {t("nav.myDecks")}
                </button>
                <button className="nav-button" onClick={library.startNew}>
                    {t("nav.new")}
                </button>
                <Menu label={t("nav.share")} items={shareItems} />
                <Menu label={t("nav.tools")} items={toolItems} />
                <Menu label={t("nav.file")} items={fileItems} />
                <input type="file" ref={fileInputRef} onChange={handleFileChange} hidden accept=".ydk" />
            </nav>

            <TestHandModal open={tool === "hand"} onClose={() => setTool(null)} />
            <ProbabilityModal open={tool === "odds"} onClose={() => setTool(null)} />
            <ImportTextModal
                open={tool === "import"}
                onClose={() => setTool(null)}
                onImport={(text) => loadDeckText(text, t("file.importedName"))}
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
