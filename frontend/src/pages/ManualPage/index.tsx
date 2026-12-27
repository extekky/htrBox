import {
  Activity,
  CreditCard,
  Download,
  Gauge,
  Globe,
  MonitorSmartphone,
} from "lucide-react";
import { PageCard } from "@/components/layout/PageCard";
import { Question } from "@/components/layout/PageMenu";
import menu from "@/components/layout/PageMenu/PageMenu.module.css";
import { StatusChip } from "@/components/users/StatusBadge";
import { getAccountStatus } from "@/lib/account";
import { DEFAULT_TRAFFIC_LIMIT_GB } from "@/lib/constants";
import { SupportLinks } from "../HelpPage";
import s from "./ManualPage.module.css";

const statuses = [
  {
    ...getAccountStatus({ allowed: true, active: true }),
    description: "Подписка действует. Можно подключаться.",
  },
  {
    ...getAccountStatus({ allowed: true, active: false }),
    description: "Срок подписки истёк или ещё не задан.",
  },
  {
    ...getAccountStatus({ allowed: false, active: false }),
    description: "Доступ закрыт. Обратитесь в поддержку.",
  },
];

export function ManualPage() {
  return (
    <PageCard>
      <section className={menu.section}>
        <h2>Аккаунт и подписка</h2>
        <Question icon={Activity} title="Что означает статус аккаунта?">
          <ul className={s.statuses}>
            {statuses.map(({ label, color, description }) => (
              <li key={label}>
                <StatusChip className={color}>{label}</StatusChip>
                <span>{description}</span>
              </li>
            ))}
          </ul>
        </Question>
        <Question icon={CreditCard} title="Сколько стоит подписка?">
          220 ₽ за 30 дней. Продлить подписку можно в профиле через СБП.
        </Question>
      </section>
      <section className={menu.section}>
        <h2>Правила использования</h2>
        <Question
          icon={MonitorSmartphone}
          title="Сколько устройств можно подключить?"
        >
          Один ключ допускает до трёх одновременных подключений. При четвёртом
          подключении аккаунт блокируется.
        </Question>
        <Question icon={Gauge} title="Есть ли лимит трафика?">
          Трафик безлимитный. Шкала на {DEFAULT_TRAFFIC_LIMIT_GB} ГБ в профиле
          помогает оценить расход.
        </Question>
        <Question icon={Download} title="Можно ли пользоваться торрентами?">
          Через торренты нельзя скачивать большие файлы.
        </Question>
        <Question
          icon={Globe}
          title="Что делать, если с VPN не открываются российские сайты?"
        >
          При включённом VPN некоторые российские сайты и домены могут быть
          недоступны. Чтобы они открывались без отключения VPN, потребуется
          дополнительная настройка. Скоро мы добавим пошаговую инструкцию.
        </Question>
      </section>
      <SupportLinks />
    </PageCard>
  );
}
