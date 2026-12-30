import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchActivity, type ActivityPeriod } from "@/api/traffic";
import type { ServerPublicResponse } from "@/api/types";
import { SectionCard, SectionEmpty } from "@/components/dashboard/SectionCard";
import { TabHighlight } from "@/components/ui/TabHighlight";
import { useTabHighlight } from "@/hooks/useTabHighlight";
import s from "./ActivityChart.module.css";

const periods = [
  ["hour", "Час"],
  ["day", "Сутки"],
  ["week", "Неделя"],
] as const;

export function ActivityChart({
  servers,
  serverId,
  onSelect,
}: {
  servers: ServerPublicResponse[];
  serverId: string | null;
  onSelect: (id: string | null) => void;
}) {
  const [period, setPeriod] = useState<ActivityPeriod>("day");
  const track = useTabHighlight<HTMLDivElement>(period);
  const [index, setIndex] = useState<number | null>(null);
  const { data, isError } = useQuery({
    queryKey: ["activity", period, serverId],
    queryFn: () => fetchActivity(period, serverId),
    staleTime: 60_000,
    refetchInterval: 60_000,
  });
  const counts = data?.counts ?? [];
  const peak = Math.max(1, ...counts);
  const active = index ?? counts.indexOf(Math.max(...counts));
  const formatter = new Intl.DateTimeFormat("ru-RU", {
    ...(period === "week" && { day: "numeric", month: "short" }),
    hour: "2-digit",
    minute: "2-digit",
  });
  function time(i: number) {
    return data ? formatter.format(Date.parse(data.start) + i * data.minutes * 60_000) : "";
  }
  function detail(i: number) {
    return `${time(i)} – ${time(i + 1)} · ${counts[i]}`;
  }

  return (
    <div className={s.root}>
      <SectionCard title="Пользователи с трафиком" count={data?.total}>
        <div className={s.controls}>
          <select
            className={s.server}
            aria-label="Сервер для статистики и онлайна"
            value={serverId ?? ""}
            onChange={(event) => onSelect(event.target.value || null)}
          >
            <option value="">Все серверы</option>
            {servers.map((server) => (
              <option key={server.id} value={server.id}>
                {server.country} · {server.city}
              </option>
            ))}
          </select>
          <div className={s.periods} role="group" aria-label="Период">
            <div className={s.track} ref={track}>
              {periods.map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={s.period}
                  aria-pressed={period === key}
                  onClick={() => {
                    setPeriod(key);
                    setIndex(null);
                  }}
                >
                  {label}
                </button>
              ))}
              <TabHighlight>
                {periods.map(([key, label]) => (
                  <span key={key} className={s.period}>{label}</span>
                ))}
              </TabHighlight>
            </div>
          </div>
        </div>
        {isError ? (
          <SectionEmpty label="Не удалось обновить статистику" />
        ) : !data ? (
          <SectionEmpty label="Загружаем статистику…" />
        ) : !data.total ? (
          <SectionEmpty label="За этот период трафик не зарегистрирован" />
        ) : (
          <>
            <p className={s.detail}>
              {index === null ? "Пик" : "Интервал"} · {detail(active)}
            </p>
            <div className={s.chart} role="group" aria-label="Уникальные пользователи по интервалам">
              {counts.map((count, i) => (
                <button
                  key={i}
                  aria-label={detail(i)}
                  aria-pressed={active === i}
                  onFocus={() => setIndex(i)}
                  onMouseEnter={() => setIndex(i)}
                  onClick={() => setIndex(i)}
                >
                  <span style={{ height: `${(count / peak) * 100}%` }} />
                </button>
              ))}
            </div>
            <div className={s.axis}>
              <span>{time(0)}</span>
              <span>{time(counts.length / 2)}</span>
              <span>{time(counts.length)}</span>
            </div>
          </>
        )}
      </SectionCard>
    </div>
  );
}
