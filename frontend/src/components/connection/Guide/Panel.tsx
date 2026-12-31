import { ContentTransition } from "@/components/ui/ContentTransition";
import type { ReactNode } from "react";
import s from "./Guide.module.css";

export function Steps({ platform, children }: { platform: string; children: ReactNode }) {
  return (
    <ContentTransition as="ol" changeKey={platform} className={s.steps} role="list" aria-label="Шаги подключения">
      {children}
    </ContentTransition>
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
