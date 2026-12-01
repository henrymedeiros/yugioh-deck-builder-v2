import React, { useMemo } from "react";
import Modal from "./ui/Modal.jsx";
import { useDecksContext } from "../contexts/DecksContext.jsx";
import { useI18n } from "../i18n/useI18n.js";
import { usePreferences } from "../contexts/PreferencesContext.jsx";
import { deckPrice, formatMoney, priceBreakdown, VENDORS } from "../lib/prices.js";
import { ZONES } from "../lib/deckRules.js";

export function VendorSelect() {
    const { vendor, setVendor } = usePreferences();
    const { t } = useI18n();
    return (
        <label className="vendor-select">
            {t("prices.store")}{" "}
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
    const { t } = useI18n();
    const rows = useMemo(() => priceBreakdown(deck, vendor), [deck, vendor]);
    const all = ZONES.flatMap((zone) => deck[zone]);
    const total = deckPrice(all, vendor);
    const money = (value) => (value == null ? "—" : formatMoney(value, vendor));

    return (
        <Modal open={open} onClose={onClose} title={t("prices.title")} className="prices">
            <div className="tool-bar">
                <VendorSelect />
                <span>
                    {t("prices.total")} <strong>{money(total.total)}</strong>
                    {total.missing > 0 && <span className="text-white/70"> {t("prices.missing", { count: total.missing })}</span>}
                </span>
            </div>
            {rows.length === 0 ? (
                <p>{t("prices.empty")}</p>
            ) : (
                <div className="prices-table">
                    <table>
                        <thead>
                            <tr>
                                <th scope="col">{t("prices.card")}</th>
                                <th scope="col">{t("prices.copies")}</th>
                                <th scope="col">{t("prices.each")}</th>
                                <th scope="col">{t("prices.subtotal")}</th>
                            </tr>
                        </thead>
                        {ZONES.filter((zone) => deck[zone].length > 0).map((zone) => (
                            <tbody key={zone}>
                                <tr className="zone-row">
                                    <th scope="rowgroup" colSpan={3}>
                                        {t(`zone.${zone}`)}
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
            <p className="text-xs text-white/60 mt-3">{t("prices.note")}</p>
        </Modal>
    );
}
