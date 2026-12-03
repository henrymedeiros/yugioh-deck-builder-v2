import { toast } from "react-toastify";
import { useDecksContext } from "../contexts/DecksContext.jsx";
import { useI18n } from "../i18n/useI18n.js";
import { parseDeckText } from "../lib/share.js";
import { useDeckLibrary } from "./useDeckLibrary.js";
import { useLoadDeck } from "./useLoadDeck.js";

/** Loading a deck from a .ydk file or the demo deck (nav menus and the empty deck). Both are dealt in. */
export function useDeckFiles() {
    const { setDeckInfo } = useDecksContext();
    const { loadDeck, loading } = useLoadDeck();
    const library = useDeckLibrary();
    const { t } = useI18n();

    async function loadYdkText(text, name, options) {
        const parsed = parseDeckText(text);
        if (!parsed) {
            toast.error(t("file.invalidYdk"));
            return;
        }
        if (!(await library.confirmDiscard())) return;
        setDeckInfo({ name, savedId: null });
        loadDeck(parsed, options);
    }

    function importYdk() {
        const input = document.createElement("input");
        input.type = "file";
        input.accept = ".ydk";
        input.onchange = () => {
            const file = input.files[0];
            if (!file) return;
            file.text().then((text) => loadYdkText(text, file.name.replace(/\.ydk$/i, ""), { deal: true }));
        };
        input.click();
    }

    function loadDemoDeck() {
        fetch(`${import.meta.env.BASE_URL}demo.ydk`)
            .then((response) => {
                if (!response.ok) throw new Error("Failed to load deck file");
                return response.text();
            })
            .then((text) => loadYdkText(text, t("file.demoName"), { deal: true }))
            .catch(() => toast.error(t("file.demoFailed")));
    }

    return { importYdk, loadDemoDeck, loading };
}
