import { useState } from "react";
import {
  AlertTriangle,
  ChevronDown,
  Gift,
  MessageCircle,
  Send,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { PanelList } from "./Panel";
import s from "./Guide.module.css";

const SUPPORT = {
  telegram: "https://t.me/stdoq",
  vk: "https://vk.ru/stdoq",
};

function ContactButtons({ compact = false }: { compact?: boolean }) {
  return (
    <div className={s.contactButtons}>
      <a
        href={SUPPORT.telegram}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          s.contactButton,
          compact ? s.contactButtonCompact : s.contactButtonDefault,
          s.contactButtonPrimary,
        )}
      >
        <Send size={15} />
        Telegram
      </a>
      <a
        href={SUPPORT.vk}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          s.contactButton,
          compact ? s.contactButtonCompact : s.contactButtonDefault,
          s.contactButtonSecondary,
        )}
      >
        <MessageCircle size={15} />
        VK
      </a>
    </div>
  );
}

// ---------------------------------------------------------------
// Блок активации / пробного периода — НЕ шаг, вводная информация
// ---------------------------------------------------------------

export function ActivationCallout() {
  const [open, setOpen] = useState(false);

  return (
    <div className={s.activationCallout}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={s.activationButton}
      >
        <div className={s.activationInner}>
          <span className={s.activationIcon}>
            <Gift size={17} />
          </span>
          <div className={s.activationBody}>
            <p className={s.activationTitle}>Новый пользователь?</p>
          </div>
        </div>
        <ChevronDown
          size={17}
          className={cn(s.activationChevron, open && s.activationChevronOpen)}
        />
      </button>

      {open ? (
        <div className={s.activationContent}>
          <p className={s.activationText}>
            Напишите нам в Telegram или VK и укажите свой юзернейм — включим
            пробный доступ —{" "}
            <strong className={s.activationStrong}>7 дней</strong>, обычно в
            течение дня. Дальше продлить подписку можно самостоятельно, по СБП,
            в личном кабинете.
          </p>
          <ContactButtons />
        </div>
      ) : null}
    </div>
  );
}

// ---------------------------------------------------------------
// Блок помощи — НЕ шаг, вводная информация
// ---------------------------------------------------------------

export function HelpSection() {
  const [open, setOpen] = useState(false);

  return (
    <div className={s.helpRoot}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={s.helpButton}
      >
        <div className={s.helpInner}>
          <span className={s.helpIcon}>
            <AlertTriangle size={17} />
          </span>
          <div className={s.helpBody}>
            <p className={s.helpTitle}>Не получилось подключиться?</p>
          </div>
        </div>
        <ChevronDown
          size={17}
          className={cn(s.helpChevron, open && s.helpChevronOpen)}
        />
      </button>

      {open ? (
        <div className={s.helpContent}>
          <div className={s.helpListWrap}>
            <PanelList
              items={[
                "Попробуйте выбрать другой сервер в личном кабинете.",
                "Проверьте в личном кабинете, что пробная подписка активна.",
                "Скопируйте ключ в личном кабинете ещё раз и добавьте его заново.",
                "Перезапустите приложение и подключитесь снова.",
              ]}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
