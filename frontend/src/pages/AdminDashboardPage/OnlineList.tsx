import { useState } from "react";
import type { OnlineUser } from "@/api/types";
import { Reveal } from "@/components/ui/Reveal";
import { pickAvatar } from "@/components/users/Avatars";
import { pluralize } from "@/lib/formatters";
import s from "./OnlineList.module.css";

const previewSize = 4;

interface Props {
  connections: [string, OnlineUser][];
  cities: Map<string, string>;
  names: Set<string>;
  onView: (name: string) => void;
}

export function OnlineList({ connections, cities, names, onView }: Props) {
  const [expanded, setExpanded] = useState(false);

  function row([name, info]: [string, OnlineUser]) {
    const Avatar = pickAvatar(name);
    const locations = info.servers
      ?.map((id) => cities.get(id) ?? id)
      .join(", ");
    const count = info.connections;

    return (
      <button
        key={name}
        type="button"
        className={s.row}
        disabled={!names.has(name)}
        onClick={() => onView(name)}
      >
        <span aria-hidden="true">
          <Avatar />
        </span>
        <span className={s.person}>
          <span className={s.name}>{name}</span>
          {locations && <span className={s.city}>{locations}</span>}
        </span>
        <span className={s.total} title="Сумма по всем серверам">
          {count} {pluralize(count, "соединение", "соединения", "соединений")}
        </span>
      </button>
    );
  }

  return (
    <div className={s.list} aria-label="Подключения" role="group">
      {connections.slice(0, previewSize).map(row)}
      {connections.length > previewSize && (
        <>
          <Reveal open={expanded}>
            {connections.slice(previewSize).map(row)}
          </Reveal>
          <button
            type="button"
            className={s.more}
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? "Свернуть" : `Ещё ${connections.length - previewSize}`}
          </button>
        </>
      )}
    </div>
  );
}
