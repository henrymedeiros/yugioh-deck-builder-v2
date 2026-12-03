import React, { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { useDecksContext } from "../contexts/DecksContext";
import { useDeckLibrary } from "../hooks/useDeckLibrary";
import { useLoadDeck } from "../hooks/useLoadDeck";
import { useDeckFiles } from "../hooks/useDeckFiles";
import { toYdk } from "../lib/ydk";
import { readShareHash, shareUrl, toTextList } from "../lib/share";
import { copyText } from "../utils/clipboard";
import { renderDeckImage } from "../lib/deckImage";
import { FORMATS } from "../lib/banlist";
import { useFormat } from "../contexts/FormatContext";
import { useI18n } from "../i18n/useI18n.js";
import { downloadFile } from "../utils/download";
import Menu from "./ui/Menu.jsx";
import { confirmDialog } from "./ui/ConfirmDialog.jsx";
import MyDecksModal from "./MyDecksModal.jsx";
import TestHandModal from "./TestHandModal.jsx";
import ProbabilityModal from "./ProbabilityModal.jsx";

const ids = (cards) => cards.map((card) => card.id);
const deckIds = (deck) => ({ main: ids(deck.main), extra: ids(deck.extra), side: ids(deck.side) });

/** File name safe version of the deck name. */
const fileName = (name) => (name.trim() || "deck").replace(/[\\/:*?"<>|]+/g, "_");

function NavBar() {
    const { deck, deckInfo, setDeckInfo, clearDeck } = useDecksContext();
    const { loadDeck } = useLoadDeck();
    const files = useDeckFiles();
    const library = useDeckLibrary();
    const { format } = useFormat();
    const { t } = useI18n();
    const [renderingImage, setRenderingImage] = useState(false);
    const [myDecksOpen, setMyDecksOpen] = useState(false);
    // Which tool modal is open: "hand", "odds" or null.
    const [tool, setTool] = useState(null);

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

    // A share link opened in a tab where the app is already running.
    const latestRef = useRef(null);
    latestRef.current = { loadDeck, library, setDeckInfo };
    useEffect(() => {
        const onHashChange = async () => {
            const shared = readShareHash(window.location.hash);
            if (!shared) return;
            window.history.replaceState(null, "", window.location.pathname + window.location.search);
            const { loadDeck, library, setDeckInfo } = latestRef.current;
            if (!(await library.confirmDiscard())) return;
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

    function exportYdk() {
        const ydk = toYdk(deckIds(deck));
        downloadFile(`${fileName(deckInfo.name)}.ydk`, ydk);
    }

    const fileItems = [
        { label: t("file.importYdk"), onSelect: files.importYdk, disabled: files.loading },
        { label: t("file.exportYdk"), onSelect: exportYdk },
    ];

    const toolItems = [
        { label: t("tools.hand"), onSelect: () => setTool("hand") },
        { label: t("tools.odds"), onSelect: () => setTool("odds") },
        { label: t("tools.demo"), onSelect: files.loadDemoDeck, disabled: files.loading },
    ];

    const shareItems = [
        { label: t("share.link"), onSelect: () => copy(shareUrl(deckIds(deck), deckInfo.name), "link"), disabled: isEmpty },
        { label: t("share.text"), onSelect: () => copy(toTextList(deck, deckInfo.name), "text"), disabled: isEmpty },
        {
            label: renderingImage ? t("share.imageBusy") : t("share.image"),
            onSelect: downloadImage,
            disabled: isEmpty || renderingImage,
        },
    ];

    return (
        <header id="appNavbar">
            {/* The game's logo, then the app's name after a hairline, like a product sub-brand. */}
            <h1 className="brand" translate="no">
                <img src={`${import.meta.env.BASE_URL}yu-gi-oh_logo.png`} alt="Yu-Gi-Oh!" width="350" height="123" />
                <span>{t("app.title")}</span>
            </h1>

            {/* Looks like a field, with a pencil, so it reads as "type the deck's name here". */}
            <label className={`deck-name ${deckInfo.name.trim() ? "" : "is-empty"}`}>
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
                    <path d="M9.5 1.75l2.75 2.75L4.5 12.25H1.75V9.5z M8 3.25l2.75 2.75" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
                </svg>
                <input
                    name="deck-name"
                    autoComplete="off"
                    value={deckInfo.name}
                    placeholder={t("nav.namePlaceholder")}
                    aria-label={t("nav.deckName")}
                    maxLength={60}
                    spellCheck={false}
                    onChange={(e) => setDeckInfo((info) => ({ ...info, name: e.target.value }))}
                    onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
                />
            </label>

            <nav className="nav-actions" aria-label={t("nav.actions")}>
                <button className="btn btn-primary" onClick={() => library.save()} title={t("nav.saveTitle")}>
                    {t("nav.save")}
                </button>
                <button
                    className="btn btn-ghost"
                    onClick={() => {
                        library.refresh();
                        setMyDecksOpen(true);
                    }}
                >
                    {t("nav.myDecks")}
                </button>
                <button className="btn btn-ghost" onClick={library.startNew}>
                    {t("nav.new")}
                </button>
                <button
                    className="btn btn-ghost"
                    disabled={isEmpty}
                    onClick={async () => {
                        const confirmed = await confirmDialog({
                            title: t("nav.clearTitle"),
                            message: t("nav.clearMessage"),
                            confirmLabel: t("nav.clear"),
                            danger: true,
                        });
                        if (!confirmed) return;
                        clearDeck();
                        toast.success(t("nav.cleared"));
                    }}
                >
                    {t("nav.clear")}
                </button>
                <span className="nav-divider" aria-hidden="true" />
                <Menu label={t("nav.share")} items={shareItems} />
                <Menu label={t("nav.tools")} items={toolItems} />
                <Menu label={t("nav.file")} items={fileItems} />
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
