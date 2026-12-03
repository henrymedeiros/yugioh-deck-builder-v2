import "../src/styles/globals.scss";

import CardInfo from "./components/CardInfo.jsx";
import CardsSearch from "./components/CardsSearch.jsx";
import Decks from "./components/Decks.jsx";

import NavBar from "./components/NavBar.jsx";
import { SearchProvider } from "./contexts/SearchContext.jsx";
import Toasts from "./components/ui/Toasts.jsx";
import ConfirmHost from "./components/ui/ConfirmDialog.jsx";

import { BrowserRouter as Router } from "react-router-dom";

import Footer from "./components/Footer.jsx";
import React from "react";
import { useAutosave } from "./hooks/useDeckLibrary.js";
import { useFrameInset } from "./hooks/useFrameInset.js";
import { useI18n } from "./i18n/useI18n.js";

function App() {
    useAutosave();
    useFrameInset();
    const { t } = useI18n();
    return (
        <Router basename={import.meta.env.BASE_URL}>
            <div className="app">
                <a className="skip-link" href="#main-deck">
                    {t("app.skip")}
                </a>
                <Toasts />
                <ConfirmHost />
                <NavBar></NavBar>
                <div className="appSections">
                    <CardInfo></CardInfo>

                    <Decks></Decks>
                    <SearchProvider>
                        <CardsSearch></CardsSearch>
                    </SearchProvider>
                </div>
                <Footer></Footer>
                <p id="search-card-help" className="sr-only">
                    {t("search.help")}
                </p>
                <p id="deck-card-help" className="sr-only">
                    {t("deck.help")}
                </p>
            </div>
        </Router>
    );
}
export default App;
