import {
  BadgeRussianRuble,
  Clock,
  PackageCheck,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { LegalLayout, FactRow } from "./LegalLayout";
import s from "./LegalPages.module.css";

export function ServicePage() {
  return (
    <LegalLayout
      title="Описание услуги и условия предоставления"
      subtitle="HtrBox предоставляет пользователю доступ к VPN-сервису на основе Hysteria2 через личный кабинет."
    >
      <section className={s.grid}>
        <FactRow
          icon={PackageCheck}
          title="Что получает пользователь"
          text="Доступ к личной VPN-ссылке, выбору доступного сервера, статистике трафика и базовой технической поддержке."
        />
        <FactRow
          icon={BadgeRussianRuble}
          title="Стоимость"
          text="Стоимость доступа указывается на странице оплаты или сообщается пользователю перед оплатой."
        />
        <FactRow
          icon={Clock}
          title="Срок предоставления"
          text="Доступ предоставляется на оплаченный период подписки. Срок подписки отображается в личном кабинете пользователя."
        />
        <FactRow
          icon={Truck}
          title="Доставка"
          text="Физическая доставка не осуществляется. Услуга предоставляется в электронном виде через личный кабинет после регистрации и активации доступа."
        />
      </section>

      <Card className={s.sectionCard}>
        <div className={s.sectionHead}>
          <span className={s.iconWrap}>
            <ShieldCheck size={16} />
          </span>
          <h2 className={s.sectionTitle}>Ограничения</h2>
        </div>
        <p className={s.text}>
          Сервис предназначен для законного доступа к сети и защиты соединения.
          Пользователь обязан соблюдать законодательство применимой юрисдикции и
          не использовать сервис для противоправных действий.
        </p>
      </Card>
    </LegalLayout>
  );
}
