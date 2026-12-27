import type { ReactNode } from "react";
import s from "./Guide.module.css";

export function Steps({ children }: { children: ReactNode }) {
  return (
    <ol className={s.steps} role="list" aria-label="Шаги подключения">
      {children}
    </ol>
  );
}

export function Step({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <li className={s.step}>
      <h2>{title}</h2>
      {children}
    </li>
  );
}
