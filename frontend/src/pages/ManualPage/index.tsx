import { PageCard } from "@/components/layout/PageCard";
import { Question } from "@/components/layout/PageMenu";
import menu from "@/components/layout/PageMenu/PageMenu.module.css";
import { AccountStatusChip } from "@/components/users/StatusBadge";
import { getAccountStatus } from "@/lib/account";
import { DEFAULT_TRAFFIC_LIMIT_GB } from "@/lib/constants";
import s from "./ManualPage.module.css";

const statuses = [
  {
    ...getAccountStatus({ allowed: true, active: true }),
    description: "Можно подключаться к VPN.",
  },
  {
    ...getAccountStatus({ allowed: true, active: false }),
    description: "Подписка истекла или ещё не активирована.",
  },
  {
    ...getAccountStatus({ allowed: false, active: false }),
    description: "Аккаунт заблокирован.",
  },
];

export function ManualPage() {
  return (
    <PageCard>
      <section className={menu.section}>
        <h2>Аккаунт и подписка</h2>
        <Question defaultOpen title="Что значит статус аккаунта?">
          <ul className={s.statuses}>
            {statuses.map(({ label, color, description }) => (
              <li key={label}>
                <AccountStatusChip label={label} color={color} />
                <span>{description}</span>
              </li>
            ))}
          </ul>
        </Question>
        <Question defaultOpen title="Сколько стоит подписка?">
          Подписка стоит 220 ₽ за 30 дней. Чтобы продлить её, откройте профиль
          и нажмите «Оплатить» в разделе «Оплата через СБП».
        </Question>
      </section>
      <section className={menu.section}>
        <h2>Правила использования</h2>
        <Question
          defaultOpen
          title="Сколько устройств можно подключить?"
        >
          Один ключ допускает до трёх одновременных подключений. При четвёртом
          подключении аккаунт блокируется.
        </Question>
        <Question defaultOpen title="Есть ли лимит трафика?">
          Трафик безлимитный. Шкала на {DEFAULT_TRAFFIC_LIMIT_GB} ГБ в профиле
          помогает оценить расход.
        </Question>
        <Question defaultOpen title="Можно ли пользоваться торрентами?">
          Через торренты нельзя скачивать большие файлы.
        </Question>
        <Question
          defaultOpen
          title="Что делать, если с VPN не открываются российские сайты?"
        >
          При включённом VPN некоторые российские сайты и домены могут быть
          недоступны. Чтобы они открывались без отключения VPN, потребуется
          дополнительная настройка. Скоро мы добавим пошаговую инструкцию.
        </Question>
      </section>
    </PageCard>
  );
}
