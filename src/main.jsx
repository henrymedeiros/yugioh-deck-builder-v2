import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";
import { SelectedCardProvider } from "./contexts/SelectedCardContext";
import { DecksProvider } from "./contexts/DecksContext";
import { FormatProvider } from "./contexts/FormatContext";
import { PreferencesProvider } from "./contexts/PreferencesContext";

ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
        <PreferencesProvider>
            <FormatProvider>
                <DecksProvider>
                    <SelectedCardProvider>
                        <App />
                    </SelectedCardProvider>
                </DecksProvider>
            </FormatProvider>
        </PreferencesProvider>
    </React.StrictMode>
);
