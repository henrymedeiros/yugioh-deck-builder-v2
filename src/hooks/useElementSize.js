import { useEffect, useRef, useState } from "react";

/** Content-box size of an element, updated when it resizes. */
export function useElementSize() {
    const ref = useRef(null);
    const [size, setSize] = useState({ width: 0, height: 0 });

    useEffect(() => {
        const element = ref.current;
        if (!element) return;
        const observer = new ResizeObserver(([entry]) => {
            const { width, height } = entry.contentRect;
            setSize((prev) => (prev.width === width && prev.height === height ? prev : { width, height }));
        });
        observer.observe(element);
        return () => observer.disconnect();
    }, []);

    return [ref, size];
}
