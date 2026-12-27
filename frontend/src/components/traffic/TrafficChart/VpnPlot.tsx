import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import type { TrafficDays } from "@/hooks/useTraffic";
import { buildYScale, type TrafficPoint } from "@/lib/trafficModel";
import { formatTraffic } from "./formatters";
import { groupTraffic } from "./intervals";
import s from "./TrafficChart.module.css";

const date = new Intl.DateTimeFormat("ru-RU", {
  day: "2-digit",
  month: "2-digit",
  timeZone: "Europe/Moscow",
});
const time = new Intl.DateTimeFormat("ru-RU", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Moscow",
});

export function VpnPlot({
  data,
  days,
}: {
  data: TrafficPoint[];
  days: TrafficDays;
}) {
  const { hours, bars } = useMemo(() => groupTraffic(data, days), [data, days]);
  const peak = Math.max(...bars.map((bar) => bar.gb));
  const [unit, factor] =
    peak >= 1
      ? (["ГБ", 1] as const)
      : peak >= 1 / 1024
        ? (["МБ", 1024] as const)
        : (["КБ", 1048576] as const);
  const scale = buildYScale(Math.max(0.001, peak * factor), 5);
  const [active, setActive] = useState<number | null>(null);
  const tap = useRef<{
    x: number;
    y: number;
    id: number;
    start: number;
  } | null>(null);
  const plot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function reset() {
      tap.current = null;
      setActive(null);
    }
    function outside(event: globalThis.PointerEvent) {
      if (!event.isPrimary || !plot.current?.contains(event.target as Node))
        reset();
    }
    window.addEventListener("scroll", reset, true);
    document.addEventListener("pointerdown", outside, true);
    return () => {
      window.removeEventListener("scroll", reset, true);
      document.removeEventListener("pointerdown", outside, true);
    };
  }, []);

  function indexAt(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return Math.max(
      0,
      Math.min(
        bars.length - 1,
        Math.floor(((event.clientX - rect.left) * bars.length) / rect.width),
      ),
    );
  }
  function isTap(event: PointerEvent<HTMLDivElement>) {
    const start = tap.current;
    return (
      start &&
      start.id === event.pointerId &&
      event.timeStamp - start.start < 350 &&
      Math.hypot(event.clientX - start.x, event.clientY - start.y) < 8
    );
  }
  const tickStep = days === 1 ? 6 : 8;
  const firstTick = bars.findIndex(
    ({ start }) => days === 1 || time.format(start) === "00:00",
  );
  const current = active === null ? undefined : bars[active];
  const range =
    current &&
    `${date.format(current.start)} · ${time.format(current.start)}–${time.format(current.end)}`;
  return (
    <div className={s.plot}>
      <div className={s.graph}>
        {scale.ticks.map((value) => (
          <div
            key={value}
            className={s.gridLine}
            style={{ bottom: `${(value / scale.domainMax) * 100}%` }}
          >
            <span>
              {Number(value.toPrecision(3))} {unit}
            </span>
          </div>
        ))}
        <div
          className={s.bars}
          ref={plot}
          role="slider"
          tabIndex={0}
          aria-label="Трафик по интервалам"
          aria-valuemin={0}
          aria-valuemax={bars.length - 1}
          aria-valuenow={active ?? bars.length - 1}
          aria-valuetext={
            current
              ? `${range}, ${formatTraffic(current.gb, true)}`
              : "Выберите интервал"
          }
          onKeyDown={(event) => {
            const i = active ?? bars.length - 1;
            switch (event.key) {
              case "ArrowLeft":
              case "ArrowDown":
                setActive(Math.max(0, i - 1));
                break;
              case "ArrowRight":
              case "ArrowUp":
                setActive(Math.min(bars.length - 1, i + 1));
                break;
              case "Home":
                setActive(0);
                break;
              case "End":
                setActive(bars.length - 1);
                break;
              case "Escape":
                setActive(null);
                break;
              default:
                return;
            }
            event.preventDefault();
          }}
          onBlur={() => setActive(null)}
          onPointerDown={(e) => {
            if (e.pointerType === "mouse") return;
            tap.current = e.isPrimary
              ? {
                  x: e.clientX,
                  y: e.clientY,
                  id: e.pointerId,
                  start: e.timeStamp,
                }
              : null;
          }}
          onPointerMove={(e) => {
            if (e.pointerType === "mouse") setActive(indexAt(e));
            else if (!isTap(e)) tap.current = null;
          }}
          onPointerUp={(e) => {
            if (isTap(e)) {
              const i = indexAt(e);
              setActive((prev) => (prev === i ? null : i));
            }
            tap.current = null;
          }}
          onPointerCancel={() => {
            tap.current = null;
            setActive(null);
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse") setActive(null);
          }}
        >
          {bars.map((bar, i) => (
            <div key={bar.start} className={s.column}>
              <div
                className={s.bar}
                data-active={active === i}
                style={{
                  height: `${((bar.gb * factor) / scale.domainMax) * 100}%`,
                }}
              />
              {firstTick >= 0 &&
                i >= firstTick &&
                (i - firstTick) % tickStep === 0 &&
                (days !== 1 || i < 24) && (
                  <span className={s.tick} data-edge={i >= bars.length - 2}>
                    {days === 1
                      ? time.format(bar.start)
                      : date.format(bar.start)}
                  </span>
                )}
            </div>
          ))}
        </div>
      </div>
      <div className={s.readout}>
        {current ? (
          <>
            <span>{range}</span>
            <span>{formatTraffic(current.gb, true)}</span>
          </>
        ) : (
          <>
            <span>
              {hours === 1
                ? "По часам"
                : `По ${hours} ${hours === 3 ? "часа" : "часов"}`}
            </span>
            <span>МСК</span>
          </>
        )}
      </div>
    </div>
  );
}
