import type { ReactNode } from "react";
import s from "./SectionCard.module.css";

interface SectionCardProps {
  title: string;
  count?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
}

export function SectionCard({
  title,
  count,
  action,
  children,
}: SectionCardProps) {
  return (
    <section className={s.root}>
      <header className={s.header}>
        <h2>{title}</h2>
        {count != null && <span className={s.count}>{count}</span>}
        {action}
      </header>
      {children}
    </section>
  );
}

export function SectionEmpty({ label }: { label: string }) {
  return <p className={s.empty}>{label}</p>;
}
