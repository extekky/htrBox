import { useHistoryState } from "wouter/use-browser-location";
import {
  BookOpen,
  CircleHelp,
  FileText,
  Files,
  Info,
  Mail,
  Send,
} from "lucide-react";
import { PageCard } from "@/components/layout/PageCard";
import { MenuLink } from "@/components/layout/PageMenu";
import s from "@/components/layout/PageMenu/PageMenu.module.css";
import {
  LEGAL_DOCUMENTS,
  SUPPORT_EMAIL_URL,
  SUPPORT_TELEGRAM_URL,
} from "@/lib/constants";

export function SupportLinks() {
  return (
    <section className={s.section}>
      <h2>Поддержка</h2>
      <MenuLink
        href={SUPPORT_TELEGRAM_URL}
        icon={Send}
        label="Написать в Telegram"
        hint="@stdoq · Укажите свой логин"
      />
      <MenuLink
        href={SUPPORT_EMAIL_URL}
        icon={Mail}
        label="Написать на почту"
        hint="Ответ может занять больше времени"
      />
    </section>
  );
}

export function SupportAndProject({
  fromHelp = false,
}: {
  fromHelp?: boolean;
}) {
  return (
    <>
      <SupportLinks />
      <section className={s.section}>
        <h2>О проекте</h2>
        <MenuLink href="/about" icon={Info} label="О сервисе" />
        {fromHelp ? (
          <MenuLink href="/service" icon={Files} label="Об услуге" />
        ) : (
          <MenuLink href="/documents" icon={Files} label="Документы" />
        )}
      </section>
    </>
  );
}

export function HelpPage() {
  return (
    <PageCard>
      <section className={s.section}>
        <h2>Начало работы</h2>
        <MenuLink href="/chekavo" icon={BookOpen} label="Как подключиться" />
        <MenuLink href="/manual" icon={CircleHelp} label="Справка" />
      </section>
      <SupportAndProject fromHelp />
    </PageCard>
  );
}

export function DocumentsPage() {
  const registration =
    useHistoryState<{ registration?: boolean }>()?.registration === true;
  return (
    <PageCard title="Документы">
      <section className={s.section}>
        {LEGAL_DOCUMENTS.map(({ href, title }) => (
          <MenuLink
            key={href}
            href={href}
            icon={FileText}
            label={title}
            state={{ registration }}
          />
        ))}
      </section>
    </PageCard>
  );
}
