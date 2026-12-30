/**
 * Стандартный лимит трафика в ГБ (по умолчанию).
 */
export const DEFAULT_TRAFFIC_LIMIT_GB = 100;

/**
 * Время показа тоста в мс (3 секунды)
 */
export const DEFAULT_TOAST_DURATION = 3000;

export const SUPPORT_EMAIL_URL = "mailto:garryerel@gmail.com";
export const SUPPORT_TELEGRAM_URL = "https://t.me/stdoq";

export const LEGAL_DOCUMENTS = [
  { href: "/service", label: "Услуга" },
  { href: "/offer", label: "Условия" },
  { href: "/privacy", label: "Данные" },
] as const;
