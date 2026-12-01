import "../src/styles/globals.scss";

import CardInfo from "./components/CardInfo.jsx";
import CardsSearch from "./components/CardsSearch.jsx";
import Decks from "./components/Decks.jsx";

import NavBar from "./components/NavBar.jsx";
import { SearchProvider } from "./contexts/SearchContext.jsx";
import { ToastContainer } from "react-toastify";

import { BrowserRouter as Router } from "react-router-dom";

import Footer from "./components/Footer.jsx";
import React from "react";
import { useAutosave } from "./hooks/useDeckLibrary.js";
import { useI18n } from "./i18n/useI18n.js";

function App() {
    useAutosave();
    const { t } = useI18n();
    return (
        <Router>
            <div className="app">
                <ToastContainer
                    position="bottom-left"
                    autoClose={2000}
                    theme="dark"
                    limit={1}
                    preventDuplicates
                />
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
