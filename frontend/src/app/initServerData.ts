import { ApiRequestError } from "@/api/client";
import { getServers } from "@/api/servers";
import { generateUrl } from "@/api/hysteria";
import { useServerStore } from "@/stores/serverStore";

/** Загружает активные серверы и обновляет ссылки для текущего пользователя. */
export async function initServerData(username: string): Promise<void> {
  const loadId = Symbol();
  const { getState, setState } = useServerStore;
  const isCurrent = () => getState().keyLoad?.id === loadId;
  setState({ keyLoad: { id: loadId, pending: null } });

  try {
    const active = (await getServers()).filter((server) => server.active);
    if (!isCurrent()) return;

    const { selectedServer, urlMap } = getState();
    const ids = active.map((server) => server.id);
    setState({
      servers: active,
      rateLimitedServerIds: [],
      selectedServer: active.find((s) => s.id === selectedServer?.id) ?? active[0] ?? null,
      urlMap: Object.fromEntries(Object.entries(urlMap).filter(([id]) => ids.includes(id))),
      keyLoad: { id: loadId, pending: ids },
    });

    // Запускаем все запросы вместе, показываем каждый ключ сразу после ответа.
    await Promise.all(
      ids.map(async (id) => {
        let rateLimited = false;
        const result = await generateUrl(username, id).catch((error: unknown) => {
          rateLimited = error instanceof ApiRequestError && error.status === 429;
          return null;
        });
        const { keyLoad, urlMap, rateLimitedServerIds } = getState();
        if (keyLoad?.id !== loadId || !keyLoad.pending) return;

        const next = { ...urlMap };
        if (result?.url) next[id] = result.url;
        else delete next[id];
        setState({
          urlMap: next,
          rateLimitedServerIds: rateLimited
            ? [...rateLimitedServerIds, id]
            : rateLimitedServerIds,
          keyLoad: { id: loadId, pending: keyLoad.pending.filter((item) => item !== id) },
        });
      }),
    );
  } finally {
    if (isCurrent()) setState({ keyLoad: null });
  }
}
