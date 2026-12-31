import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import s from "./ToggleCard.module.css";

// -------------------------------------------------------------
// Свойства компонента ToggleCard
// -------------------------------------------------------------

export interface ToggleCardProps {
  icon?: ReactNode;
  /** Текст метки, отображаемый в карточке. */
  label: string;
  /** Описание, отображаемое под меткой. */
  description: string;
  /** Текущее состояние переключателя (включено/выключено). */
  checked: boolean;
  disabled?: boolean;
  /** Функция обратного вызова, вызываемая при изменении состояния. */
  onChange: (v: boolean) => void;
}

// -------------------------------------------------------------
// Компонент ToggleCard
// Переключаемая карточка для булевых полей.
// Используется в модальных окнах создания/редактирования пользователей и серверов
// для полей "разрешено" и "активно".
//
// Визуальные состояния:
// - Выбрано   -> основная граница + светлый основной фон
// - Не выбрано -> нейтральная граница + эффект при наведении
// -------------------------------------------------------------

/**
 * Компонент `ToggleCard` представляет собой кликабельную карточку-переключатель
 * для булевых полей, таких как "разрешено" или "активно".
 *
 * @param {ToggleCardProps} props - Свойства компонента.
 * @param {string} props.label - Основная метка карточки.
 * @param {string} props.description - Дополнительное описание карточки.
 * @param {boolean} props.checked - Определяет, находится ли карточка в активном состоянии.
 * @param {(v: boolean) => void} props.onChange - Обработчик события изменения состояния карточки.
 */

export function ToggleCard({
  icon,
  label,
  description,
  checked,
  disabled,
  onChange,
}: ToggleCardProps) {
  return (
    <button
      type="button"
      role="switch"
      disabled={disabled}
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(s.root, checked ? s.rootChecked : s.rootUnchecked)}
    >
      {icon}
      <span className={s.text}>
        <span className={s.label}>{label}</span>
        <span className={s.description}>{description}</span>
      </span>
      <span
        className={cn(
          s.indicator,
          checked ? s.indicatorChecked : s.indicatorUnchecked,
        )}
      />
    </button>
  );
}
