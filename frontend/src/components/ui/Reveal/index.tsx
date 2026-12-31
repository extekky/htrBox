import type { ReactNode } from "react";
import s from "./Reveal.module.css";

// Измеряем содержимое независимо от анимируемой высоты обёртки.
function observeHeight(content: HTMLDivElement) {
  const wrapper = content.parentElement!;
  const observer = new ResizeObserver(([entry]) => {
    wrapper.style.setProperty("--reveal-height", `${entry.contentRect.height}px`);
  });
  observer.observe(content);
  return () => observer.disconnect();
}

type RevealProps = {
  open: boolean;
  id?: string;
  children: ReactNode;
};

export function Reveal({ open, id, children }: RevealProps) {
  return (
    <div className={s.reveal} id={id} inert={!open}>
      <div className={s.clip} ref={observeHeight}>
        {children}
      </div>
    </div>
  );
}
