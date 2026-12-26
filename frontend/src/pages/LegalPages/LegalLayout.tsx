import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";
import { Card } from "@/components/ui/Card";
import s from "./LegalPages.module.css";

export const supportTelegramUrl = "https://t.me/stdoq";

interface LegalLayoutProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export function LegalLayout({ title, subtitle, children }: LegalLayoutProps) {
  return (
    <div className={s.root}>
      <div className={s.inner}>
        <div className={s.topNav}>
          <Link href="/login" className={s.backLink}>
            <ArrowLeft size={15} />
            Вернуться обратно
          </Link>
          <nav className={s.navLinks}>
            <Link href="/service" className={s.navLink}>
              Услуга
            </Link>
            <Link href="/refund" className={s.navLink}>
              Возврат
            </Link>
            <Link href="/offer" className={s.navLink}>
              Оферта
            </Link>
            <Link href="/privacy" className={s.navLink}>
              Данные
            </Link>
          </nav>
        </div>

        <header className={s.header}>
          <h1 className={s.title}>{title}</h1>
          <p className={s.subtitle}>{subtitle}</p>
          <p className={s.meta}>Дата публикации: 2 июня 2026 года</p>
        </header>

        {children}
      </div>
    </div>
  );
}

export function FactRow({
  icon: Icon,
  title,
  text,
}: {
  icon: React.ComponentType<{ size?: number }>;
  title: string;
  text: React.ReactNode;
}) {
  return (
    <Card className={s.factCard}>
      <span className={s.iconWrap}>
        <Icon size={16} />
      </span>
      <div className={s.factTextWrap}>
        <h2 className={s.sectionTitle}>{title}</h2>
        <p className={s.text}>{text}</p>
      </div>
    </Card>
  );
}
