import { Question } from "@/components/layout/PageMenu";
import menu from "@/components/layout/PageMenu/PageMenu.module.css";

export function Support() {
  return (
    <div className={menu.section}>
      <Question title="Не удаётся подключиться">
        Проверьте, активна ли подписка. Выберите другой сервер в профиле,
        скопируйте новый ключ целиком и добавьте его в приложение. Перезапустите
        приложение и подключитесь снова.
      </Question>
    </div>
  );
}
