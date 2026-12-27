import type { CSSProperties } from "react";
import { ServerOff } from "lucide-react";
import s from "./ServerSelector.module.css";
import type { ServerPublicResponse } from "@/api/types";

interface ServerSelectorProps<T extends ServerPublicResponse> {
  servers: T[];
  selectedServerId: string | null;
  getDetail?: (server: T) => string;
  onSelect: (server: T) => void;
}

function Location({
  server,
  detail,
}: {
  server: ServerPublicResponse;
  detail?: string;
}) {
  return (
    <>
      <span className={s.itemBody}>
        <span>{server.country}</span>
        <span className={s.itemCity}>{server.city}</span>
      </span>
      {detail && <span className={s.detail}>{detail}</span>}
    </>
  );
}

export function ServerSelector<T extends ServerPublicResponse>({
  servers,
  selectedServerId,
  onSelect,
  getDetail,
}: ServerSelectorProps<T>) {
  if (servers.length === 0) {
    return (
      <div className={s.empty}>
        <div className={s.emptyIcon}>
          <ServerOff size={18} />
        </div>
        <div>
          <p className={s.emptyTitle}>Нет доступных серверов</p>
          <p className={s.emptyHint}>Активные серверы временно недоступны</p>
        </div>
      </div>
    );
  }

  const index = servers.findIndex((server) => server.id === selectedServerId);
  return (
    <div className={s.list} role="group" aria-label="Выбор сервера">
      {servers.map((server) => (
        <button
          key={server.id}
          type="button"
          aria-pressed={server.id === selectedServerId}
          onClick={() => onSelect(server)}
          className={s.item}
        >
          <Location server={server} detail={getDetail?.(server)} />
        </button>
      ))}
      {index >= 0 && (
        <div
          className={s.highlight}
          aria-hidden="true"
          style={{ "--row": index } as CSSProperties}
        >
          <div className={s.labels}>
            {servers.map((server) => (
              <span key={server.id} className={s.item}>
                <Location server={server} detail={getDetail?.(server)} />
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
