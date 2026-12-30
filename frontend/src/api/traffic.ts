import { get } from "@/api/client";
import type { TrafficBucketResponse } from "@/api/types";

/**
 * Получает трафик текущего пользователя за указанный период.
 * - `days` может быть от 1 до 7 — это параметр API для выбора периода.
 * - Возвращает массив бакетов с трафиком за 5-минутные интервалы.
 */
export function fetchMyTraffic(days: number): Promise<TrafficBucketResponse[]> {
  return get<TrafficBucketResponse[]>(`/traffic/me?days=${days}`);
}

/**
 * Получает трафик конкретного пользователя за указанный период.
 * - `username` — имя пользователя.
 * - `days` может быть от 1 до 7 — это параметр API для выбора периода.
 * - Возвращает массив бакетов с трафиком за 5-минутные интервалы.
 */
export function fetchUserTraffic(
  username: string,
  days: number,
): Promise<TrafficBucketResponse[]> {
  return get<TrafficBucketResponse[]>(
    `/traffic/user/${encodeURIComponent(username)}?days=${days}`,
  );
}

export type ActivityPeriod = "hour" | "day" | "week";

/**
 * Получает число уникальных пользователей с трафиком. Доступно только администраторам.
 * - `period` — последний час, сутки или неделя.
 * - `serverId` — идентификатор сервера или `null` для всех серверов.
 * - `counts` содержит число пользователей по интервалам, `total` — за весь период без повторов.
 */
export function fetchActivity(period: ActivityPeriod, serverId: string | null) {
  const params = new URLSearchParams({ period });
  if (serverId) params.set("server_id", serverId);
  return get<{
    start: string;
    minutes: number;
    total: number;
    counts: number[];
  }>(`/traffic/activity?${params}`);
}
