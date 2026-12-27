import type { TrafficDays } from "@/hooks/useTraffic";

export function formatTraffic(gb: number, localized = false): string {
  if (gb === 0) return localized ? "0 Б" : "0 B";
  if (gb < 0.001)
    return `${(gb * 1024 * 1024).toFixed(0)} ${localized ? "КБ" : "KB"}`;
  if (gb < 1)
    return `${(gb * 1024).toFixed(gb * 1024 < 10 ? 2 : 1)} ${localized ? "МБ" : "MB"}`;
  return `${gb.toFixed(localized ? 2 : 3)} ${localized ? "ГБ" : "GB"}`;
}

export function formatYTick(gb: number): string {
  if (gb === 0) return "0";
  if (gb < 0.001) return `${(gb * 1024 * 1024).toFixed(0)}K`;
  if (gb < 1) return `${(gb * 1024).toFixed(0)}M`;
  return `${gb.toFixed(1)}G`;
}

export function formatXTick(ts: number, days: TrafficDays): string {
  return new Date(ts).toLocaleString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
    day: days >= 7 ? "numeric" : undefined,
    month: days >= 7 ? "short" : undefined,
    timeZone: "Europe/Moscow",
  });
}

export function formatTooltipLabel(ts: number, days: TrafficDays): string {
  const date = new Date(ts);
  if (days === 1) {
    return date.toLocaleTimeString("ru-RU", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Europe/Moscow",
    });
  }

  return date.toLocaleString("ru-RU", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Moscow",
  });
}
