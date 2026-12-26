import { Link } from "wouter";
import { Card } from "@/components/ui/Card";
import { LegalLayout, supportTelegramUrl } from "./LegalLayout";
import s from "./LegalPages.module.css";

export function OfferPage() {
  return (
    <LegalLayout
      title="Договор оферты"
      subtitle="Настоящий документ является предложением владельца сервиса HtrBox заключить договор на предоставление доступа к сервису."
    >
      <Card className={s.sectionCard}>
        <div className={s.sectionHead}>
          <h2 className={s.sectionTitle}>1. Предмет договора</h2>
        </div>
        <p className={s.text}>
          Владелец сервиса HtrBox предоставляет пользователю доступ к сервису, а
          пользователь оплачивает доступ и использует сервис на условиях
          настоящей оферты.
        </p>
      </Card>

      <Card className={s.sectionCard}>
        <h2 className={s.sectionTitle}>2. Порядок оказания услуги</h2>
        <p className={s.text}>
          Услуга предоставляется в электронном виде. После регистрации и оплаты
          пользователь получает доступ к личной ссылке и доступным настройкам
          подключения. Физическая доставка не осуществляется.
        </p>
      </Card>

      <Card className={s.sectionCard}>
        <h2 className={s.sectionTitle}>3. Стоимость и оплата</h2>
        <p className={s.text}>
          Стоимость доступа указывается на странице оплаты или сообщается
          пользователю перед оплатой. Оплата может выполняться через платежного
          провайдера. Платежный провайдер самостоятельно обрабатывает платежные
          данные пользователя.
        </p>
      </Card>

      <Card className={s.sectionCard}>
        <h2 className={s.sectionTitle}>4. Возврат и отмена платежа</h2>
        <p className={s.text}>
          Условия возврата и отмены платежа указаны на странице{" "}
          <Link className={s.inlineLink} href="/refund">
            условия возврата и отмены платежа
          </Link>
          .
        </p>
      </Card>

      <Card className={s.sectionCard}>
        <h2 className={s.sectionTitle}>5. Обязанности пользователя</h2>
        <p className={s.text}>
          Пользователь обязуется использовать сервис законно, не передавать
          доступ третьим лицам без согласования и не совершать действий, которые
          нарушают законодательство, права третьих лиц или стабильность работы
          сервиса.
        </p>
      </Card>

      <Card className={s.sectionCard}>
        <h2 className={s.sectionTitle}>6. Персональные данные</h2>
        <p className={s.text}>
          Обработка персональных данных осуществляется согласно{" "}
          <Link className={s.inlineLink} href="/privacy">
            политике обработки персональных данных
          </Link>
          .
        </p>
      </Card>

      <Card className={s.sectionCard}>
        <h2 className={s.sectionTitle}>7. Контакты</h2>
        <p className={s.text}>
          По вопросам исполнения оферты, оплаты, возврата и поддержки
          пользователь может связаться с владельцем через{" "}
          <a
            className={s.inlineLink}
            href={supportTelegramUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            telegram
          </a>
          .
        </p>
      </Card>
    </LegalLayout>
  );
}
