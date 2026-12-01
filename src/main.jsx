import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";
import { SelectedCardProvider } from "./contexts/SelectedCardContext";
import { DecksProvider } from "./contexts/DecksContext";
import { FormatProvider } from "./contexts/FormatContext";

ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
        <FormatProvider>
            <DecksProvider>
                <SelectedCardProvider>
                    <App />
                </SelectedCardProvider>
            </DecksProvider>
        </FormatProvider>
    </React.StrictMode>
);
