import { ContentTransition } from "@/components/ui/ContentTransition";
import { useId, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import {
  DropDownMenu,
  DropDownMenuContent,
  DropDownMenuItem,
  DropDownMenuTrigger,
} from "@/components/ui/DropDownMenu";
import { useQuery } from "@tanstack/react-query";
import { fetchActivity, type ActivityPeriod } from "@/api/traffic";
import type { ServerPublicResponse } from "@/api/types";
import { SectionEmpty, SectionError } from "@/components/dashboard/SectionCard";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import chart from "@/components/traffic/TrafficChart/TrafficChart.module.css";
import s from "./ActivityChart.module.css";

const periods = [
  ["hour", "Час"],
  ["day", "День"],
  ["week", "Неделя"],
] as const;

const periodText: Record<ActivityPeriod, string> = {
  hour: "час",
  day: "день",
  week: "неделю",
};

export function ActivityChart({
  servers,
  serverId,
  onSelect,
}: {
  servers: ServerPublicResponse[];
  serverId: string | null;
  onSelect: (id: string | null) => void;
}) {
  const uid = useId();
  const panelId = `activity-${uid}`;
  const [period, setPeriod] = useState<ActivityPeriod>("day");
  const { data, isError, refetch } = useQuery({
    queryKey: ["activity", period, serverId],
    queryFn: () => fetchActivity(period, serverId),
    staleTime: 60_000,
    refetchInterval: 60_000,
  });
  const options = [
    { id: null, label: "Все серверы" },
    ...servers.map(({ id, country, city }) => ({
      id,
      label: `${country} · ${city}`,
    })),
  ];
  const selected =
    options.find((option) => option.id === serverId) ?? options[0];
  return (
    <div className={s.root}>
      <section className={`${chart.root} ${chart.vpn}`}>
        <header className={s.header}>
          <div>
            <h2>Пользователи с трафиком</h2>
            <ContentTransition
              as="p"
              className={chart.total}
              changeKey={data?.total ?? "pending"}
            >
              {data?.total ?? "—"}
            </ContentTransition>
          </div>
          <div className={s.controls}>
            <DropDownMenu>
              <DropDownMenuTrigger
                className={s.server}
                aria-label={`Сервер для статистики и онлайна: ${selected.label}`}
              >
                <span>{selected.label}</span>
                <ChevronDown size={16} aria-hidden />
              </DropDownMenuTrigger>
              <DropDownMenuContent
                align="end"
                className={s.serverMenu}
                collisionPadding={8}
                aria-label="Выберите сервер"
              >
                {options.map(({ id, label }) => (
                  <DropDownMenuItem
                    key={id ?? "all"}
                    onSelect={() => onSelect(id)}
                    aria-current={id === selected.id}
                  >
                    {label}
                    {id === selected.id && (
                      <Check className={s.check} size={16} aria-hidden />
                    )}
                  </DropDownMenuItem>
                ))}
              </DropDownMenuContent>
            </DropDownMenu>
            <SegmentedControl<ActivityPeriod>
              label="Период графика активности"
              options={periods}
              value={period}
              onChange={setPeriod}
              panelId={panelId}
            />
          </div>
        </header>
        <ContentTransition
          id={panelId}
          role="tabpanel"
          aria-labelledby={`${panelId}-${period}`}
          changeKey={`${period}:${serverId}:${isError}:${data?.counts.join(",")}`}
        >
          {isError ? (
            <SectionError
              label="Не удалось обновить статистику"
              onRetry={() => void refetch()}
            />
          ) : !data ? (
            <SectionEmpty label="Загружаем статистику…" />
          ) : !data.total ? (
            <SectionEmpty label={`Нет трафика за ${periodText[period]}`} />
          ) : (
            <ActivityPlot
              key={`${period}:${serverId}`}
              period={period}
              data={data}
            />
          )}
        </ContentTransition>
      </section>
    </div>
  );
}

function ActivityPlot({
  period,
  data,
}: {
  period: ActivityPeriod;
  data: Awaited<ReturnType<typeof fetchActivity>>;
}) {
  const [index, setIndex] = useState<number | null>(null);
  const { counts } = data;
  const peak = Math.max(1, ...counts);
  const active = index ?? counts.indexOf(Math.max(...counts));
  const formatter = new Intl.DateTimeFormat("ru-RU", {
    ...(period === "week" && { day: "numeric", month: "short" }),
    hour: "2-digit",
    minute: "2-digit",
  });
  function time(i: number) {
    return formatter.format(Date.parse(data.start) + i * data.minutes * 60_000);
  }
  function detail(i: number) {
    return `${time(i)} – ${time(i + 1)} · ${counts[i]}`;
  }

  return (
    <>
      <p className={s.detail}>
        {index === null ? "Пик" : "Интервал"} · {detail(active)}
      </p>
      <div
        className={s.chart}
        role="group"
        aria-label="Уникальные пользователи по интервалам"
        onPointerMove={(event) => {
          const { left, width } = event.currentTarget.getBoundingClientRect();
          const slot = Math.floor(
            ((event.clientX - left) / width) * counts.length,
          );
          setIndex(Math.max(0, Math.min(counts.length - 1, slot)));
        }}
        onPointerLeave={() => setIndex(null)}
        onPointerCancel={() => setIndex(null)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget))
            setIndex(null);
        }}
      >
        {counts.map((count, i) => (
          <button
            key={i}
            aria-label={detail(i)}
            aria-pressed={active === i}
            onFocus={() => setIndex(i)}
            tabIndex={active === i ? 0 : -1}
            onKeyDown={(event) => {
              const next = {
                ArrowLeft: i - 1,
                ArrowRight: i + 1,
                Home: 0,
                End: counts.length - 1,
              }[event.key];
              if (typeof next !== "number") return;
              event.preventDefault();
              event.currentTarget.parentElement
                ?.querySelectorAll("button")
                [next]?.focus();
            }}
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
  );
}
