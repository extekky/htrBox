import { useLayoutEffect, useRef } from "react";

export function useTabHighlight<T extends HTMLElement>(active: string | number) {
  const nav = useRef<T>(null);

  useLayoutEffect(() => {
    const bar = nav.current;
    if (!bar) return;
    const buttons = bar.querySelectorAll("a, button");

    const align = () => {
      const current = bar.querySelector(
        '[aria-current="page"], [aria-pressed="true"], [aria-selected="true"], [aria-checked="true"]',
      );
      if (!current) {
        bar.style.setProperty("--tab-left", "0px");
        bar.style.setProperty("--tab-right", "100%");
        return;
      }
      const bounds = bar.getBoundingClientRect();
      const target = current.getBoundingClientRect();
      // Полноэкранный редактор скрывает #root. Сохраняем последние видимые границы.
      if (!bounds.width || !target.width) return;
      bar.style.setProperty("--tab-left", `${target.left - bounds.left}px`);
      bar.style.setProperty("--tab-right", `${bounds.right - target.right}px`);
    };

    align();
    const observer = new ResizeObserver(align);
    buttons.forEach((button) => observer.observe(button));
    observer.observe(bar);
    return () => observer.disconnect();
  }, [active]);

  return nav;
}
