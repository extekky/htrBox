import type { ReactNode } from "react";
import { Link } from "wouter";
import { SUPPORT_TELEGRAM_URL } from "@/lib/constants";
import { WeekDots } from "@/components/layout/WeekDots";
import s from "./AuthLayout.module.css";

export function AuthLayout({
  registration = false,
  loading,
  children,
}: {
  registration?: boolean;
  loading: boolean;
  children: ReactNode;
}) {
  return (
    <main className={s.root}>
      <div className={s.inner}>
        <header className={s.header}>
          <WeekDots mode={loading ? "loading" : "intro"} />
          <h1 className={s.title}>
            {registration ? "Регистрация в htrBox" : "Вход в htrBox"}
          </h1>
        </header>
        {children}
        <footer className={s.footer}>
          <p>
            {registration ? "Уже есть аккаунт? " : "Нет аккаунта? "}
            <Link
              href={registration ? "/login" : "/register"}
              className={s.link}
            >
              {registration ? "Войти" : "Зарегистрироваться"}
            </Link>
          </p>
          <nav className={s.links} aria-label="Поддержка и информация">
            <a href={SUPPORT_TELEGRAM_URL} target="_blank" rel="noopener noreferrer">
              Поддержка
            </a>
            <span aria-hidden="true">·</span>
            <Link href="/service" state={{ registration, fromAuth: true }}>
              Об услуге
            </Link>
          </nav>
        </footer>
      </div>
    </main>
  );
}
