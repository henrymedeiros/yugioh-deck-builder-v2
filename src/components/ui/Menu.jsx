import React, { useEffect, useId, useRef, useState } from "react";

/**
 * Dropdown menu button. Items are { label, onSelect, disabled }.
 * Keyboard: Enter/Space/ArrowDown open it, arrows move, Escape closes.
 */
export default function Menu({ label, items, className = "" }) {
    const [open, setOpen] = useState(false);
    const rootRef = useRef(null);
    const buttonRef = useRef(null);
    const itemRefs = useRef([]);
    const menuId = useId();

    useEffect(() => {
        if (!open) return;
        const onPointerDown = (e) => {
            if (!rootRef.current?.contains(e.target)) setOpen(false);
        };
        document.addEventListener("pointerdown", onPointerDown);
        itemRefs.current.find((item) => item && !item.disabled)?.focus();
        return () => document.removeEventListener("pointerdown", onPointerDown);
    }, [open]);

    function close() {
        setOpen(false);
        buttonRef.current?.focus();
    }

    function onMenuKeyDown(e) {
        const enabled = itemRefs.current.filter((item) => item && !item.disabled);
        const index = enabled.indexOf(document.activeElement);
        if (e.key === "Escape" || e.key === "Tab") {
            if (e.key === "Escape") e.preventDefault();
            close();
        } else if (e.key === "ArrowDown") {
            e.preventDefault();
            enabled[(index + 1) % enabled.length]?.focus();
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            enabled[(index - 1 + enabled.length) % enabled.length]?.focus();
        }
    }

    return (
        <div className={`menu ${className}`} ref={rootRef}>
            <button
                ref={buttonRef}
                className="btn btn-ghost btn-menu"
                aria-haspopup="menu"
                aria-expanded={open}
                aria-controls={menuId}
                onClick={() => setOpen((value) => !value)}
                onKeyDown={(e) => {
                    if (e.key === "ArrowDown") {
                        e.preventDefault();
                        setOpen(true);
                    }
                }}
            >
                {label}
                <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" focusable="false">
                    <path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" />
                </svg>
            </button>
            {open && (
                <ul className="menu-list" role="menu" id={menuId} onKeyDown={onMenuKeyDown}>
                    {items.map((item, i) => (
                        <li key={item.label} role="none">
                            <button
                                ref={(el) => (itemRefs.current[i] = el)}
                                role="menuitem"
                                disabled={item.disabled}
                                onClick={() => {
                                    close();
                                    item.onSelect();
                                }}
                            >
                                {item.label}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
