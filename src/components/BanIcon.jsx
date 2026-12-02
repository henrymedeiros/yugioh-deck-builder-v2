import React from "react";

const LIMITS = { Limited: "1", "Semi-Limited": "2" };

/** Banlist mark in the style of the official list: a red ring, yellow number or a "no" sign. */
export default function BanIcon({ status, className = "" }) {
    if (status !== "Forbidden" && !LIMITS[status]) return null;
    return (
        <svg className={`ban-icon ${className}`} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
            <circle cx="20" cy="20" r="17" fill="#111" stroke="#e10600" strokeWidth="5" />
            {status === "Forbidden" ? (
                <line x1="8" y1="8" x2="32" y2="32" stroke="#e10600" strokeWidth="5" />
            ) : (
                <text
                    x="20"
                    y="21"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#ffd60a"
                    stroke="#000"
                    strokeWidth="2"
                    // Inline style: the app's global font rule beats SVG presentation attributes.
                    style={{ fontFamily: "Arial Black, Arial, sans-serif", fontWeight: 900, fontSize: 26, paintOrder: "stroke" }}
                >
                    {LIMITS[status]}
                </text>
            )}
        </svg>
    );
}
