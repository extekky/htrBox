import type { ReactNode } from "react";
import { PageCard } from "@/components/layout/PageCard";
import s from "./Article.module.css";

interface ArticleProps {
  title: string;
  intro: string;
  children: ReactNode;
}

export function Article({ title, intro, children }: ArticleProps) {
  return (
    <PageCard>
      <article className={s.article}>
        <header>
          <h1>{title}</h1>
          <p>{intro}</p>
        </header>
        {children}
      </article>
    </PageCard>
  );
}
