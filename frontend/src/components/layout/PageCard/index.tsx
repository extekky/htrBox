import { useVisibilityPreference } from "@/hooks/useVisibilityPreference";
import type { ReactNode } from "react";
import { MonthGarland } from "@/components/layout/MonthGarland";
import s from "./PageCard.module.css";
export function PageCard({
  children,
  title,
  meta,
}: {
  children: ReactNode;
  title?: ReactNode;
  meta?: ReactNode;
}) {
  const [showGarland] = useVisibilityPreference("garland");
  return (
    <div className={s.root}>
      {showGarland && <MonthGarland />}
      {title != null && (
        <header className={s.header}>
          <h1>{title}</h1>
          {meta && <div className={s.meta}>{meta}</div>}
        </header>
      )}
      {children}
    </div>
  );
}
