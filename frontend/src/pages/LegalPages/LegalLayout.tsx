import { Children, type ReactNode } from "react";
import { PageCard } from "@/components/layout/PageCard";
import s from "./LegalPages.module.css";

export const supportTelegramUrl = "https://t.me/stdoq";

interface LegalLayoutProps {
  title: string;
  subtitle: ReactNode;
  children: ReactNode;
  variant?: "document" | "cards";
}

export function LegalLayout({
  title,
  subtitle,
  children,
  variant = "document",
}: LegalLayoutProps) {
  const header = (
    <header>
      <h1>{title}</h1>
      <p>{subtitle}</p>
    </header>
  );

  return (
    <article className={s.article}>
      <PageCard>
        {variant === "cards" ? (
          <>
            <div className={s.panel}>{header}</div>
            {Children.map(children, (group) => (
              <div className={s.panel}>{group}</div>
            ))}
          </>
        ) : (
          <div className={s.panel}>
            {header}
            {children}
          </div>
        )}
      </PageCard>
    </article>
  );
}
