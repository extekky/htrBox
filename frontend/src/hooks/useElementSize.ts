import { useEffect, useRef, useState } from "react";

interface ElementSize {
  width: number;
  height: number;
}

export function useElementSize<T extends HTMLElement>(
  initialSize: ElementSize,
) {
  const ref = useRef<T>(null);
  const [size, setSize] = useState(initialSize);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let rafId = 0;

    const update = (nextWidth: number, nextHeight: number) => {
      const width = Math.max(1, Math.round(nextWidth));
      const height = Math.max(1, Math.round(nextHeight));

      setSize((prev) =>
        prev.width === width && prev.height === height
          ? prev
          : { width, height },
      );
    };

    const rect = el.getBoundingClientRect();
    update(rect.width, rect.height);

    if (typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;

      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        update(entry.contentRect.width, entry.contentRect.height);
      });
    });

    observer.observe(el);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  return { ref, size };
}
