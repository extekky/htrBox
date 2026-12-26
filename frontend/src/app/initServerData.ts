import { getServers } from "@/api/servers";
import type { ServerPublicResponse } from "@/api/types";
import { generateUrl } from "@/api/hysteria";
import { useServerStore } from "@/stores/serverStore";

/** Загружает активные серверы и обновляет ссылки для текущего пользователя. */
export async function initServerData(username: string): Promise<void> {
  const { setSelectedServer, setUrlMap, setServers, selectedServer } =
    useServerStore.getState();

  // Получаем список всех серверов и оставляем только те, что помечены как активные
  const allServers = (await getServers()) as ServerPublicResponse[];
  const active = allServers.filter((s) => s.active);

  // Сохраняет список серверов в store
  setServers(active);

  // Запускаем параллельную генерацию URL для всех активных серверов.
  // Используем Promise.allSettled, чтобы ошибка на одном сервере не блокировала остальные.
  const results = await Promise.allSettled(
    active.map((s) => generateUrl(username, s.id)),
  );

  // Формируем карту соответствия { [serverId]: connectionUrl }
  const urlMap: Record<string, string> = {};
  results.forEach((result, i) => {
    if (result.status === "fulfilled") {
      // Сопоставляем результат с исходным сервером по индексу массива active
      urlMap[active[i].id] = result.value.url;
    }
  });

  // Сохраняем полученную карту URL в глобальный store
  setUrlMap(urlMap);

  // Логика автоматического выбора сервера:
  // Проверяем, существует ли ранее выбранный сервер и остался ли он в списке активных
  const isPersistedValid =
    selectedServer && active.some((s) => s.id === selectedServer.id);

  if (!isPersistedValid) {
    // Если сохраненный сервер невалиден или отсутствует — выбираем первый из списка активных
    setSelectedServer(active[0]);
  }
}
