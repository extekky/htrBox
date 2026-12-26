import {
  CalendarDays,
  CreditCard,
  Database,
  LockKeyhole,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { LegalLayout, FactRow } from "./LegalLayout";
import s from "./LegalPages.module.css";

const processedData = [
  "логин пользователя и id аккаунта",
  "пароль в шифрованном виде",
  "роль, статус аккаунта, срок действия подписки и служебные настройки доступа",
  "техническая статистика использования сервиса, включая объем трафика",
  "данные обращений в поддержку, если пользователь сам их передает",
];

const dataPurposes = [
  "создание аккаунта и вход в личный кабинет",
  "предоставление доступа к сервису и управление подпиской",
  "техническая поддержка, диагностика ошибок и защита от злоупотреблений",
  "исполнение требований законодательства и правил платежного провайдера",
];

export function PrivacyPage() {
  return (
    <LegalLayout
      title="Политика обработки персональных данных"
      subtitle="Настоящая политика описывает, какие данные обрабатывает сервис HtrBox, для каких целей и как пользователь может запросить удаление аккаунта."
    >
      <section className={s.grid}>
        <Card className={s.sectionCard}>
          <div className={s.sectionHead}>
            <span className={s.iconWrap}>
              <Database size={16} />
            </span>
            <h2 className={s.sectionTitle}>Какие данные обрабатываются</h2>
          </div>
          <div className={s.bulletList}>
            {processedData.map((item) => (
              <div key={item} className={s.bulletItem}>
                {item}
              </div>
            ))}
          </div>
        </Card>

        <Card className={s.sectionCard}>
          <div className={s.sectionHead}>
            <span className={s.iconWrap}>
              <ShieldCheck size={16} />
            </span>
            <h2 className={s.sectionTitle}>Цели обработки</h2>
          </div>
          <div className={s.bulletList}>
            {dataPurposes.map((item) => (
              <div key={item} className={s.bulletItem}>
                {item}
              </div>
            ))}
          </div>
        </Card>
      </section>

      <Card className={s.sectionCard}>
        <div className={s.sectionHead}>
          <span className={s.iconWrap}>
            <CreditCard size={16} />
          </span>
          <h2 className={s.sectionTitle}>Платежные данные</h2>
        </div>
        <p className={s.text}>
          HtrBox не хранит реквизиты банковских карт и другие платежные данные.
          Оплата может выполняться через платежного провайдера{" "}
          <strong>lava.ru</strong>, который обрабатывает платежную информацию по
          своим правилам и документам. В сервисе может храниться только
          служебная информация о факте оплаты, сроке подписки или статусе
          доступа, необходимая для предоставления услуги.
        </p>
      </Card>

      <section className={s.grid}>
        <FactRow
          icon={LockKeyhole}
          title="Хранение и защита"
          text="Данные используются только для работы сервиса, поддержки пользователей и защиты аккаунтов. Доступ к данным ограничен администратором сервиса. Данные не продаются, не публикуются и не передаются третьим лицам, кроме случаев, когда это необходимо для оплаты, исполнения закона или защиты прав сервиса и пользователей."
        />
        <FactRow
          icon={CalendarDays}
          title="Срок обработки"
          text="Данные аккаунта обрабатываются в течение срока использования сервиса. После удаления аккаунта данные удаляются или обезличиваются, кроме информации, которую необходимо временно сохранить по требованиям закона, платежных правил или для разрешения спорных ситуаций."
        />
      </section>

      <Card className={s.sectionCard}>
        <div className={s.sectionHead}>
          <span className={s.iconWrap}>
            <Trash2 size={16} />
          </span>
          <h2 className={s.sectionTitle}>
            Удаление аккаунта и права пользователя
          </h2>
        </div>
        <p className={s.text}>
          Пользователь может запросить удаление аккаунта через поддержку. Запрос
          на удаление аккаунта обрабатывается в течение 1 дня с момента
          получения обращения.
        </p>
      </Card>

      <Card className={s.sectionCard}>
        <p className={s.text}>
          Продолжая использовать сайт и личный кабинет HtrBox, пользователь
          подтверждает, что ознакомился с настоящей политикой. Если условия
          политики не подходят, пользователь может прекратить использование
          сервиса и обратиться в поддержку для удаления аккаунта.
        </p>
      </Card>
    </LegalLayout>
  );
}
