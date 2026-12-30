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

function formatCountries(servers: ServerPublicResponse[]) {
  const names = servers.map(({ country }) =>
    country.replace(/ *(\d+)$/, (_, n: string) => ` ${n.padStart(2, "0")}`),
  );
  const countries = new Set(names);

  // У первого узла в паре «Германия», «Германия2» номер опущен.
  return names.map((name) =>
    countries.has(`${name} 02`) && !countries.has(`${name} 01`)
      ? `${name} 01`
      : name,
  );
}

function Location({
  country,
  city,
  detail,
}: {
  country: string;
  city: string;
  detail?: string;
}) {
  return (
    <>
      <span className={s.itemBody}>
        <span>{country}</span>
        <span className={s.itemCity}>{city}</span>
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

  const countries = getDetail ? null : formatCountries(servers);
  const locations = servers.map((server, i) => (
    <Location
      key={server.id}
      country={countries?.[i] ?? server.country}
      city={server.city}
      detail={getDetail?.(server)}
    />
  ));
  const index = servers.findIndex((server) => server.id === selectedServerId);
  return (
    <div
      className={getDetail ? s.list : `${s.list} ${s.locations}`}
      role="group"
      aria-label="Выбор сервера"
    >
      {servers.map((server, i) => (
        <button
          key={server.id}
          type="button"
          aria-pressed={server.id === selectedServerId}
          onClick={() => onSelect(server)}
          className={s.item}
        >
          {locations[i]}
        </button>
      ))}
      {index >= 0 && (
        <div
          className={s.highlight}
          aria-hidden="true"
          style={{ "--row": index } as CSSProperties}
        >
          <div className={s.labels}>
            {servers.map((server, i) => (
              <span key={server.id} className={s.item}>
                {locations[i]}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
