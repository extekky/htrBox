import type { ReactNode } from "react";
import { Link } from "wouter";
import { MessageCircleQuestionMark } from "lucide-react";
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
        <div className={s.footer}>
          {registration ? "Уже есть аккаунт? " : "Нет аккаунта? "}
          <Link href={registration ? "/login" : "/register"} className={s.link}>
            {registration ? "Войти" : "Зарегистрироваться"}
          </Link>
        </div>
        <a
          className={s.support}
          href="https://t.me/stdoq"
          target="_blank"
          rel="noopener noreferrer"
        >
          <MessageCircleQuestionMark size={16} />
          Написать в поддержку
        </a>
      </div>
      <nav className={s.legal} aria-label="Документы">
        <Link href="/service">Услуга</Link>
        <Link href="/refund">Возврат</Link>
        <Link href="/offer">Оферта</Link>
        <Link href="/privacy">Данные</Link>
      </nav>
    </main>
  );
}
