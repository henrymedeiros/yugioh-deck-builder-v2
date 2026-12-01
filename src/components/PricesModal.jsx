import React, { useMemo } from "react";
import Modal from "./ui/Modal.jsx";
import { useDecksContext, ZONE_NAMES } from "../contexts/DecksContext.jsx";
import { usePreferences } from "../contexts/PreferencesContext.jsx";
import { deckPrice, formatMoney, priceBreakdown, VENDORS } from "../lib/prices.js";
import { ZONES } from "../lib/deckRules.js";

export function VendorSelect() {
    const { vendor, setVendor } = usePreferences();
    return (
        <label className="vendor-select">
            Store:{" "}
            <select value={vendor} onChange={(e) => setVendor(e.target.value)}>
                {Object.entries(VENDORS).map(([key, { label, currency }]) => (
                    <option key={key} value={key}>
                        {label} ({currency})
                    </option>
                ))}
            </select>
        </label>
    );
}

/** Price of every card in the deck for the chosen store. */
export default function PricesModal({ open, onClose }) {
    const { deck } = useDecksContext();
    const { vendor } = usePreferences();
    const rows = useMemo(() => priceBreakdown(deck, vendor), [deck, vendor]);
    const all = ZONES.flatMap((zone) => deck[zone]);
    const total = deckPrice(all, vendor);
    const money = (value) => (value == null ? "—" : formatMoney(value, vendor));

    return (
        <Modal open={open} onClose={onClose} title="Deck price" className="prices">
            <div className="tool-bar">
                <VendorSelect />
                <span>
                    Total: <strong>{money(total.total)}</strong>
                    {total.missing > 0 && <span className="text-white/70"> ({total.missing} card(s) without a price)</span>}
                </span>
            </div>
            {rows.length === 0 ? (
                <p>The deck is empty.</p>
            ) : (
                <div className="prices-table">
                    <table>
                        <thead>
                            <tr>
                                <th scope="col">Card</th>
                                <th scope="col">Copies</th>
                                <th scope="col">Each</th>
                                <th scope="col">Subtotal</th>
                            </tr>
                        </thead>
                        {ZONES.filter((zone) => deck[zone].length > 0).map((zone) => (
                            <tbody key={zone}>
                                <tr className="zone-row">
                                    <th scope="rowgroup" colSpan={3}>
                                        {ZONE_NAMES[zone]}
                                    </th>
                                    <td>{money(deckPrice(deck[zone], vendor).total)}</td>
                                </tr>
                                {rows
                                    .filter((row) => row.zone === zone)
                                    .map((row) => (
                                        <tr key={row.name}>
                                            <th scope="row">{row.name}</th>
                                            <td>{row.copies}</td>
                                            <td>{money(row.unit)}</td>
                                            <td>{money(row.subtotal)}</td>
                                        </tr>
                                    ))}
                            </tbody>
                        ))}
                    </table>
                </div>
            )}
            <p className="text-xs text-white/60 mt-3">Prices from YGOPRODeck; they can be a few days old.</p>
        </Modal>
    );
}
