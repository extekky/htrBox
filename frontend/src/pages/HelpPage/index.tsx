import {
  BookOpen,
  CircleHelp,
  Files,
  Info,
  Mail,
  Send,
} from "lucide-react";
import { PageCard } from "@/components/layout/PageCard";
import { MenuLink } from "@/components/layout/PageMenu";
import s from "@/components/layout/PageMenu/PageMenu.module.css";
import {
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
        label="Электронная почта"
        hint="Ответ может занять больше времени"
      />
    </section>
  );
}

function ProjectLinks() {
  return (
    <section className={s.section}>
      <h2>О проекте</h2>
      <MenuLink href="/about" icon={Info} label="О HtrBox" />
      <MenuLink href="/service" icon={Files} label="Условия подписки" />
    </section>
  );
}

export function SupportAndProject() {
  return (
    <>
      <SupportLinks />
      <ProjectLinks />
    </>
  );
}

export function HelpPage() {
  return (
    <PageCard>
      <section className={s.section}>
        <h2>Начало работы</h2>
        <MenuLink href="/chekavo" icon={BookOpen} label="Как подключиться" />
        <MenuLink href="/manual" icon={CircleHelp} label="Частые вопросы" />
      </section>
      <ProjectLinks />
      <SupportLinks />
    </PageCard>
  );
}
