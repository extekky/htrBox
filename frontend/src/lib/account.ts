import { formatTimeComponents, type TimeComponents } from "@/lib/formatters";
import type { UserResponse, UserSessionInfo } from "@/api/types";
import tones from "@/styles/tones.module.css";

// -------------------------------------------------------------
// Типы
// -------------------------------------------------------------

interface SubscriptionValue {
  text: string;
  sub: string;
  unit?: string;
  icon?: true;
}

/**
 * Вернуть лейбл и CSS-классы для бейджа статуса аккаунта.
 * Приоритет: заблокирован -> неактивен -> активен.
 */
export function getAccountStatus(
  profile: Pick<UserResponse | UserSessionInfo, "allowed" | "active">,
) {
  if (!profile.allowed) {
    return {
      label: "Заблокирован",
      color: tones.danger,
    };
  }
  if (!profile.active) {
    return {
      label: "Неактивен",
      color: tones.warning,
    };
  }
  return {
    label: "Активен",
    color: tones.success,
  };
}

/**
 * Вернуть данные для отображения плитки "Подписка".
 *
 * Логика:
 *   - нет даты истечения   -> "Нет / необходима активация"
 *   - срок истёк           -> "Истекла / обратитесь к администратору"
 *   - последний день       -> живой обратный отсчёт по часам/минутам
 */
export function getSubscriptionValue(
  expiresAt: string | null,
  daysLeft: number | null,
  timeLeft: TimeComponents | null,
): SubscriptionValue {
  if (!expiresAt) {
    return { text: "Нет", sub: "необходима активация" };
  }

  if (daysLeft !== null && daysLeft < 0) {
    return {
      text: "Истекла",
      sub: "время вышло, но это поправимо",
    };
  }

  if (daysLeft === 0 && timeLeft) {
    return {
      text: formatTimeComponents(timeLeft),
      sub: "осталось",
      icon: true,
    };
  }

  return { text: String(daysLeft), unit: "дн.", sub: "осталось" };
}

/**
 * Вернуть процент заполнения прогресс-бара истечения срока (0–100).
 * За 100% принимается 30 дней.
 */
export function getExpiryPct(daysLeft: number | null): number {
  if (daysLeft === null || daysLeft <= 0) return 0;
  return Math.min(100, (daysLeft / 30) * 100);
}
