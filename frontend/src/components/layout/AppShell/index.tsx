import { useContentTransition } from "@/hooks/useContentTransition";
import { useRef, useLayoutEffect, type ReactNode } from "react";
import { useLocation } from "wouter";
import { useAuthStore, selectIsAdmin } from "@/stores/authStore";
import { LEGAL_DOCUMENTS } from "@/lib/constants";
import { DocumentBar, TopBar } from "@/components/layout/TopBar";
import s from "./AppShell.module.css";

// Публичные страницы и 404 используют собственную компоновку.
const sections = new Set([
  "/profile",
  "/help",
  "/settings",
  "/admin",
  "/users",
  "/servers",
]);
const helpPages = new Set(["/manual", "/about", "/chekavo"]);

export function AppShell({ children }: { children: (location: string) => ReactNode }) {
  const [selected] = useLocation();
  const content = useRef<HTMLElement>(null);
  const location = useContentTransition(content, selected, true);
  const admin = useAuthStore(selectIsAdmin);
  const signedIn = useAuthStore((state) => Boolean(state.user && state.token));
  const isDocument = LEGAL_DOCUMENTS.some(({ href }) => href === location);
  const parentTab =
    isDocument || helpPages.has(location)
      ? admin
        ? "/settings"
        : "/help"
      : null;
  useLayoutEffect(() => {
    const previous = history.scrollRestoration;
    history.scrollRestoration = "manual";
    return () => { history.scrollRestoration = previous; };
  }, []);
  if (!sections.has(location) && !(signedIn && parentTab) && !isDocument)
    return (
      <div ref={(node) => { content.current = node; }} className={s.main}>
        {children(location)}
      </div>
    );
  return (
    <div className={s.root}>
      {isDocument ? (
        <DocumentBar location={LEGAL_DOCUMENTS.some(({ href }) => href === selected) ? selected : location} parentTab={signedIn ? parentTab : null} />
      ) : (
        <TopBar
          location={sections.has(selected) ? selected : location}
          admin={admin}
          parentTab={sections.has(selected) ? null : parentTab}
        />
      )}
      <main ref={content} className={s.main}>
        {children(location)}
      </main>
    </div>
  );
}
