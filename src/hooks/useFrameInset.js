import { useEffect } from "react";

/**
 * The three columns are centered with side margins on wide screens. This keeps
 * `--frame-inset` (the width of one margin) on `.app`, so the header and footer
 * can line their content up with the columns. The deck column's width comes from
 * the window height, so CSS alone can't know the margin.
 */
export function useFrameInset() {
    useEffect(() => {
        const app = document.querySelector(".app");
        const sections = document.querySelector(".appSections");
        if (!app || !sections) return;
        const measure = () => {
            const first = sections.firstElementChild;
            const inset = first ? first.getBoundingClientRect().left - sections.getBoundingClientRect().left : 0;
            app.style.setProperty("--frame-inset", `${Math.max(0, Math.round(inset))}px`);
        };
        const observer = new ResizeObserver(measure);
        observer.observe(sections);
        for (const column of sections.children) observer.observe(column);
        measure();
        return () => observer.disconnect();
    }, []);
}
