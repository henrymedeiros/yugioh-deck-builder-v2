// Screen reader announcements through a shared polite live region.
let region = null;

export function announce(message) {
    if (typeof document === "undefined") return;
    if (!region) {
        region = document.createElement("div");
        region.setAttribute("aria-live", "polite");
        region.setAttribute("role", "status");
        region.className = "sr-only";
        document.body.appendChild(region);
    }
    // Clearing first makes the same message be read again.
    region.textContent = "";
    setTimeout(() => (region.textContent = message), 50);
}
