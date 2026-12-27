import { CircleHelp, Gift } from "lucide-react";
import { Question } from "@/components/layout/PageMenu";
import menu from "@/components/layout/PageMenu/PageMenu.module.css";

export function Support() {
  return (
    <section className={menu.section}>
      <h2>Помощь</h2>
      <Question icon={Gift} title="Как получить пробный доступ?">
        Во вкладке «Помощь» выберите Telegram и отправьте нам свой логин. Обычно
        в течение дня мы открываем доступ на 7 дней. Продлить подписку можно
        через СБП в профиле.
      </Question>
      <Question icon={CircleHelp} title="Не удаётся подключиться">
        Проверьте, активна ли подписка. Выберите другой сервер в профиле,
        скопируйте новый ключ целиком и добавьте его в приложение. Перезапустите
        приложение и подключитесь снова.
      </Question>
    </section>
  );
}
