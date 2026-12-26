import { ChevronDown, ServerOff } from "lucide-react";
import { cn } from "@/lib/cn";
import s from "./ServerSelector.module.css";
import type { ServerPublicResponse } from "@/api/types";

interface ServerSelectorProps {
  servers: ServerPublicResponse[];
  selectedServerId: string | null;
  onSelect: (server: ServerPublicResponse) => void;
}

export function ServerSelector({
  servers,
  selectedServerId,
  onSelect,
}: ServerSelectorProps) {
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

  const selected = servers.find((server) => server.id === selectedServerId);
  return (
    <>
      <label className={s.compact}>
        <span>Сервер</span>
        <span className={s.current}>
          {selected
            ? `${selected.country} · ${selected.city}`
            : "Выберите сервер"}
        </span>
        <select
          aria-label="Выбор сервера"
          value={selectedServerId ?? ""}
          onChange={(event) => {
            const server = servers.find(
              (server) => server.id === event.currentTarget.value,
            );
            if (server) onSelect(server);
          }}
        >
          {!selectedServerId && (
            <option value="" disabled>
              Выберите сервер
            </option>
          )}
          {servers.map((server) => (
            <option key={server.id} value={server.id}>
              {server.country} · {server.city}
            </option>
          ))}
        </select>
        <ChevronDown size={16} />
      </label>
      <div className={s.list} role="group" aria-label="Выбор сервера">
        {servers.map((server) => {
          const isSelected = server.id === selectedServerId;

          return (
            <button
              key={server.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(server)}
              className={cn(
                s.item,
                isSelected ? s.itemSelected : s.itemDefault,
              )}
            >
              {/* Location */}
              <div className={s.itemBody}>
                <p
                  className={
                    isSelected ? s.itemNameSelected : s.itemNameDefault
                  }
                >
                  {server.country}
                </p>
                <p className={s.itemCity}>{server.city}</p>
              </div>
            </button>
          );
        })}
      </div>
    </>
  );
}
