import { useEffect, useId, useState } from "react";
import { Eye, EyeOff, RefreshCw } from "lucide-react";

import {
  useServerStore,
  selectSelectedServer,
  selectUrlMap,
} from "@/stores/serverStore";
import { useAuthStore, selectUser } from "@/stores/authStore";
import { initServerData } from "@/app/initServerData";
import { ApiRequestError } from "@/api/client";
import { WeekDots } from "@/components/layout/WeekDots";
import { Reveal } from "@/components/ui/Reveal";
import { CopyButton } from "@/components/ui/CopyButton";
import { happUrl } from "@/lib/happUrl";
import { useToast } from "@/hooks/useToast";
import s from "./ConnectionCard.module.css";

/**
 * Компонент карточки подключения (ConnectionCard).
 *
 * Основные задачи:
 * - Отображение текущего выбранного VPN-сервера.
 * - Генерация и показ ссылки для подключения (Hysteria2 URL).
 * - Предоставление интерфейса для копирования ключа и ручного обновления данных.
 *
 * Логика состояний:
 * - Если сервер не выбран: показывается предложение выбрать сервер.
 * - Если сервер выбран, но URL еще не загружен: показывается индикатор загрузки.
 * - Если данные доступны: отображается URL и кнопка копирования.
 */
export function ConnectionCard({ hasServers }: { hasServers: boolean }) {
  // Состояние индикации процесса обновления данных серверов
  const keyId = useId();
  const [visible, setVisible] = useState(false);
  const keyLoad = useServerStore((state) => state.keyLoad);
  const [spinning, setSpinning] = useState(false);
  const busy = !!keyLoad || spinning;

  // Извлекаем данные из глобальных хранилищ (Zustand)
  const selectedServer = useServerStore(selectSelectedServer);
  const rateLimited = useServerStore((state) =>
    !!selectedServer && state.rateLimitedServerIds.includes(selectedServer.id),
  );
  const urlMap = useServerStore(selectUrlMap);
  const user = useAuthStore(selectUser);
  const { success, error } = useToast();

  // Вычисляем URL подключения на основе выбранного сервера и карты доступных URL
  const connectionUrl = selectedServer
    ? (urlMap[selectedServer.id] ?? null)
    : null;

  /**
   * Обработчик принудительного обновления данных серверов.
   * Перезапрашивает список серверов и генерирует новые URL для текущего пользователя.
   */
  async function handleRefresh() {
    // Защита от повторных кликов и вызова без авторизации
    if (!user || busy) return;

    setSpinning(true);
    try {
      // Вызываем хук инициализации данных серверов
      await initServerData(user.username);
      const state = useServerStore.getState();
      if (state.rateLimitedServerIds.length) {
        error("Слишком много запросов", "Подождите немного и попробуйте снова");
      } else if (state.selectedServer && !state.urlMap[state.selectedServer.id]) {
        error("Ошибка", "Не удалось загрузить ключ выбранного сервера");
      } else if (state.servers.length) {
        success("Ключи обновлены");
      }
    } catch (e) {
      if (e instanceof ApiRequestError && e.status === 429) {
        error("Слишком много запросов", "Подождите немного и попробуйте снова");
      } else {
        error("Ошибка", "Не удалось обновить ключи");
      }
    }
  }

  const key = hasServers ? connectionUrl : null;
  const loading = !!keyLoad && (
    keyLoad.pending === null ||
    (!!selectedServer && keyLoad.pending.includes(selectedServer.id))
  );
  const loadId = keyLoad?.id;
  const [slowLoadId, setSlowLoadId] = useState<symbol>();
  useEffect(() => {
    if (!loadId) return;
    const timer = window.setTimeout(() => setSlowLoadId(loadId), 1000);
    return () => window.clearTimeout(timer);
  }, [loadId]);

  const visibilityLabel = visible ? "Скрыть ключ" : "Показать ключ";

  return (
    <div className={s.root}>
      {key && (
        <>
          <h2>Ключ Hysteria2</h2>
          <Reveal id={keyId} open={visible}>
            <ConnectionKey url={key} visible={visible} />
          </Reveal>
        </>
      )}
      <div className={s.actions}>
        {loading && slowLoadId === loadId ? (
          <div className={s.centeredStatus} role="status">
            <WeekDots mode="loading" />
            Загрузка ключа
          </div>
        ) : key ? (
          <>
            <button
              type="button"
              className={s.iconButton}
              aria-expanded={visible}
              aria-controls={keyId}
              aria-label={visibilityLabel}
              title={visibilityLabel}
              onClick={() => setVisible((value) => !value)}
            >
              <Eye className={s.eye} size="var(--icon-size-action)" aria-hidden />
              <EyeOff className={s.eyeOff} size="var(--icon-size-action)" aria-hidden />
            </button>
            <CopyButton
              key={selectedServer?.id}
              variant="block"
              disabled={loading}
              text={happUrl(key, selectedServer)}
            />
          </>
        ) : (
          !loading && hasServers && (
            <div className={selectedServer ? s.centeredStatus : s.placeholder}>
              {!selectedServer
                ? "Выберите сервер для получения ключа"
                : rateLimited
                  ? "Слишком много запросов. Попробуйте позже"
                  : "Не удалось загрузить ключ"}
            </div>
          )
        )}
        <button
          type="button"
          onClick={handleRefresh}
          disabled={busy}
          aria-busy={!!keyLoad}
          title="Обновить ключи"
          aria-label="Обновить ключи"
          className={s.iconButton}
        >
          <RefreshCw
            size="var(--icon-size-action)"
            className={spinning ? s.spin : undefined}
            onAnimationEnd={() => setSpinning(false)}
          />
        </button>
      </div>
    </div>
  );
}

function ConnectionKey({ url, visible }: { url: string; visible: boolean }) {
  const [current, setCurrent] = useState(url);
  const [outgoing, setOutgoing] = useState<string | null>(null);

  // При быстром переключении оставляем только последнюю пару ключей.
  if (current !== url) {
    setOutgoing(visible ? current : null);
    setCurrent(url);
  } else if (!visible && outgoing) {
    setOutgoing(null);
  }

  return (
    <div className={s.urlBox}>
      {outgoing && (
        <code
          key={outgoing}
          className={s.urlCode}
          inert
          aria-hidden="true"
          onAnimationEnd={() => setOutgoing(null)}
        >
          {outgoing}
        </code>
      )}
      <code
        key={url}
        className={s.urlCode}
        tabIndex={0}
        aria-label="Ключ подключения Hysteria2"
      >
        {url}
      </code>
    </div>
  );
}
