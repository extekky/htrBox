import { Article } from "@/components/layout/Article";
import { useEffect } from "react";
import { Link } from "wouter";
import { useHistoryState } from "wouter/use-browser-location";
import { SUPPORT_TELEGRAM_URL } from "@/lib/constants";
import { RefundTerms } from "./RefundTerms";

export function OfferPage() {
  const state = useHistoryState();
  useEffect(() => {
    if (window.location.hash === "#refund") {
      document.getElementById("refund")?.scrollIntoView();
    }
  }, []);

  return (
    <Article
      title="Договор оферты"
      intro="Владелец HtrBox предлагает заключить договор на доступ к VPN."
    >
      <h2>Предмет договора</h2>
      <p>
        Вы оплачиваете подписку и пользуетесь сервисом на условиях этой
        оферты. После регистрации и оплаты мы предоставляем личную ссылку
        и настройки подключения в электронном виде.
      </p>
      <h2>Правила использования</h2>
      <p>
        Соблюдайте закон и права других людей. Не передавайте доступ третьим
        лицам без согласования и не нарушайте работу сервиса.
      </p>
      <h2>Оплата</h2>
      <p>
        Цену указываем на странице оплаты или сообщаем до платежа.
        При оплате через платёжного провайдера он самостоятельно обрабатывает
        платёжные данные.
      </p>
      <h2>Контакты и персональные данные</h2>
      <p>
        По вопросам договора, оплаты, возврата и работы сервиса пишите
        владельцу в{" "}
        <a
          href={SUPPORT_TELEGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          Telegram
        </a>
        . Персональные данные обрабатываем согласно{" "}
        <Link state={state} href="/privacy">
          политике обработки персональных данных
        </Link>
        .
      </p>
      <RefundTerms />
    </Article>
  );
}
