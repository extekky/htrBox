import type { ReactNode } from "react";
import s from "./Guide.module.css";

export function Panel({ children }: { children: ReactNode }) {
  return <div className={s.panel}>{children}</div>;
}

export function PanelDivider() {
  return <div className={s.panelDivider} />;
}

export function PanelList({ items }: { items: string[] }) {
  return (
    <ul className={s.panelList}>
      {items.map((item) => (
        <li key={item} className={s.panelListItem}>
          <span className={s.panelListBullet} />
          {item}
        </li>
      ))}
    </ul>
  );
}
