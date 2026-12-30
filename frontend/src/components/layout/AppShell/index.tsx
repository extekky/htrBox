import { useLayoutEffect, type ReactNode } from "react";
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

export function AppShell({ children }: { children: ReactNode }) {
  const [location] = useLocation();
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
    window.scrollTo(0, 0);
  }, [location]);
  if (!sections.has(location) && !(signedIn && parentTab) && !isDocument)
    return (
      <div key={location} className={s.main}>
        {children}
      </div>
    );
  return (
    <div className={s.root}>
      {isDocument ? (
        <DocumentBar location={location} parentTab={signedIn ? parentTab : null} />
      ) : (
        <TopBar
          location={location}
          admin={admin}
          parentTab={parentTab}
        />
      )}
      <main key={location} className={s.main}>
        {children}
      </main>
    </div>
  );
}
