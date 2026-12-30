import type { ReactNode } from "react";
import s from "./TabHighlight.module.css";

export function TabHighlight({ children }: { children: ReactNode }) {
  return (
    <span className={s.highlight} aria-hidden="true">
      <span className={s.end}>
        <span className={s.labels}>{children}</span>
      </span>
    </span>
  );
}
