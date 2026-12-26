import type { ReactNode } from "react";
import { MonthGarland } from "@/components/layout/MonthGarland";
import s from "./PageCard.module.css";
export function PageCard({
  children,
  title,
  meta,
}: {
  children: ReactNode;
  title: ReactNode;
  meta?: ReactNode;
}) {
  return (
    <div className={s.root}>
      <MonthGarland />
      <header className={s.header}>
        <h1>{title}</h1>
        {meta && <div className={s.meta}>{meta}</div>}
      </header>
      {children}
    </div>
  );
}
