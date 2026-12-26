import { useLayoutEffect, useRef, type CSSProperties } from "react";
import s from "./WeekDots.module.css";

const origins = [
  [-85, -50],
  [-40, 65],
  [15, -80],
  [0, 65],
  [30, -65],
  [65, 40],
  [95, -35],
] as const;

type Mode = "static" | "intro" | "loading";

function startWave(logo: HTMLSpanElement) {
  const dots = Array.from(logo.querySelectorAll("span"));
  let frame: number;
  let start: number | undefined;

  function draw(now: number) {
    start ??= now;
    const position = 3 - 3 * Math.cos((now - start) / 210);
    dots.forEach((dot, index) => {
      const distance = Math.abs(index - position);
      const scale = 1 + 1.05 * Math.exp(-(distance ** 2) / 1.35);
      const blend = Math.max(0, 1 - distance);
      dot.style.transform = `scale(${scale})`;
      dot.style.setProperty("--wave", `${blend * 100}%`);
    });
    frame = requestAnimationFrame(draw);
  }

  frame = requestAnimationFrame(draw);
  return () => {
    cancelAnimationFrame(frame);
    for (const dot of dots) {
      dot.style.removeProperty("transform");
      dot.style.removeProperty("--wave");
    }
  };
}

export function WeekDots({ mode = "static" }: { mode?: Mode }) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const logo = ref.current;
    if (!logo || mode !== "loading") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stop: (() => void) | undefined;
    const sync = () => {
      stop?.();
      stop = reduced.matches ? undefined : startWave(logo);
    };
    sync();
    reduced.addEventListener("change", sync);
    return () => {
      reduced.removeEventListener("change", sync);
      stop?.();
    };
  }, [mode]);

  return (
    <span ref={ref} className={s.dots} data-mode={mode} aria-hidden="true">
      {origins.map(([x, y], index) => (
        <span
          key={index}
          style={
            {
              "--origin-x": `${x}px`,
              "--origin-y": `${y}px`,
              "--delay": `${index * 130}ms`,
            } as CSSProperties
          }
        />
      ))}
    </span>
  );
}
