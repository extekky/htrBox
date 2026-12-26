import { useLayoutEffect, type ReactNode } from "react";
import { useLocation } from "wouter";
import { useAuthStore, selectIsAdmin } from "@/stores/authStore";
import { TopBar } from "@/components/layout/TopBar";
import s from "./AppShell.module.css";

// Публичные страницы и 404 используют собственную компоновку.
const sections = new Set([
  "/profile",
  "/settings",
  "/admin",
  "/users",
  "/servers",
  "/manual",
  "/chekavo",
  "/about",
]);

export function AppShell({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const admin = useAuthStore(selectIsAdmin);
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);
  if (!sections.has(location)) return <>{children}</>;
  return (
    <div className={s.root}>
      <TopBar location={location} admin={admin} />
      <main className={s.main}>{children}</main>
    </div>
  );
}
