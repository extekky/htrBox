import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  type PointerEvent as ReactPointerEvent,
  useRef,
  useState,
} from "react";

import {
  getTrafficPeriod,
  trafficPeriods,
  type TrafficPeriod,
} from "@/lib/trafficPeriod";
import { VpnPlot } from "./VpnPlot";
import { useElementSize } from "@/hooks/useElementSize";
import {
  formatTraffic,
  formatYTick,
  formatXTick,
  formatTooltipLabel,
} from "./formatters";
import { cn } from "@/lib/cn";
import s from "./TrafficChart.module.css";
import range from "./TrafficPeriod.module.css";
import { Card } from "@/components/ui/Card";
import { Spinner } from "@/components/ui/Spinner";
import { useTraffic, type TrafficDays } from "@/hooks/useTraffic";
import {
  buildAreaPath,
  buildLinePath,
  buildXTicks,
  buildYScale,
  downsampleTraffic,
  findClosestPointIndexByX,
  getPointBudget,
  smoothTraffic,
  toChartPoints,
  type ChartFrame,
  type TrafficPoint,
} from "@/lib/trafficModel";

const DEFAULT_CHART_WIDTH = 320;
const DEFAULT_CHART_HEIGHT = 236;
const PADDING = {
  top: 14,
  right: 14,
  bottom: 26,
  left: 42,
} as const;

const RANGE_OPTIONS = trafficPeriods.map((value) => ({
  value,
  label: `${value}д`,
}));

const PERIOD_TEXT: Record<TrafficPeriod, string> = {
  1: "сутки",
  3: "3 дня",
  7: "7 дней",
};

interface TrafficChartProps {
  username?: string;
  vpn?: boolean;
}

function sanitizeUid(uid: string): string {
  return uid.replace(/:/g, "");
}

function getDevicePixelRatio(): number {
  if (typeof window === "undefined") return 1;
  return Math.max(1, Math.min(2, window.devicePixelRatio || 1));
}

export function TrafficChart({
  username,
  vpn = false,
}: TrafficChartProps = {}) {
  const [days, setDays] = useState<TrafficPeriod>(() =>
    vpn ? getTrafficPeriod() : 3,
  );
  const chartUid = sanitizeUid(useId());
  const gradientId = `traffic-chart-gradient-${chartUid}`;
  const panelId = `traffic-chart-panel-${chartUid}`;

  const { ref: chartRef, size } = useElementSize<HTMLDivElement>({
    width: DEFAULT_CHART_WIDTH,
    height: DEFAULT_CHART_HEIGHT,
  });

  const {
    data: rawData,
    totalGb,
    isLoading,
    isError,
  } = useTraffic(days, username);

  // useTraffic заполняет пропуски нулями даже при пустом ответе API.
  const isEmpty = !isLoading && !isError && totalGb === 0;
  const total = formatTraffic(totalGb, vpn);
  return (
    <Card className={cn(s.root, vpn && s.vpn)}>
      <div className={s.header}>
        <div className={s.headerBody}>
          <p className={s.title}>{vpn ? "График" : "Трафик"}</p>
          <p className={s.total} aria-busy={isLoading}>
            {vpn ? (
              <span className={s.totalValue}>
                {isLoading || isError ? "—" : total}
              </span>
            ) : isLoading ? (
              <span className={s.totalPlaceholder}>—</span>
            ) : (
              total
            )}
          </p>
          {!vpn && isLoading && <p className={s.subtitle}>Обновляем данные</p>}
        </div>

        <div
          className={range.tabs}
          data-days={days}
          role="tablist"
          aria-label="Период графика трафика"
        >
          {RANGE_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              id={`traffic-tab-${chartUid}-${option.value}`}
              role="tab"
              aria-selected={days === option.value}
              tabIndex={days === option.value ? 0 : -1}
              aria-controls={panelId}
              onKeyDown={(event) => {
                if (
                  !["ArrowLeft", "ArrowRight", "Home", "End"].includes(
                    event.key,
                  )
                )
                  return;
                event.preventDefault();
                const index = RANGE_OPTIONS.indexOf(option);
                const count = RANGE_OPTIONS.length;
                const next =
                  event.key === "Home"
                    ? 0
                    : event.key === "End"
                      ? count - 1
                      : (index +
                          (event.key === "ArrowRight" ? 1 : -1) +
                          count) %
                        count;
                const button =
                  event.currentTarget.parentElement?.querySelectorAll("button")[
                    next
                  ];
                button?.focus();
                button?.click();
              }}
              className={range.tabButton}
              onClick={() => setDays(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={vpn ? undefined : chartRef}
        className={cn(s.chartSurface, isEmpty && s.empty)}
        role="tabpanel"
        id={panelId}
        aria-labelledby={`traffic-tab-${chartUid}-${days}`}
      >
        {isLoading ? (
          <div className={s.stateWrap}>
            <Spinner className={s.spinner} />
          </div>
        ) : isError ? (
          <div className={s.stateWrap}>
            <p className={s.stateText}>Не удалось загрузить трафик</p>
          </div>
        ) : isEmpty ? (
          <p className={s.stateText}>Нет трафика за {PERIOD_TEXT[days]}</p>
        ) : vpn ? (
          <VpnPlot key={days} data={rawData} days={days} />
        ) : (
          <LinePlot
            rawData={rawData}
            size={size}
            days={days}
            username={username}
            gradientId={gradientId}
          />
        )}
      </div>
    </Card>
  );
}

function LinePlot({
  rawData,
  size,
  days,
  username,
  gradientId,
}: {
  rawData: TrafficPoint[];
  size: { width: number; height: number };
  days: TrafficDays;
  username?: string;
  gradientId: string;
}) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const pointBudget = useMemo(
    () => getPointBudget(size.width, getDevicePixelRatio()),
    [size.width],
  );

  const sampledData = useMemo(
    () => downsampleTraffic(rawData, pointBudget),
    [rawData, pointBudget],
  );

  const chartData = useMemo(() => smoothTraffic(sampledData, 2), [sampledData]);

  const peakValue = useMemo(
    () => Math.max(...chartData.map((p) => p.delta_gb), 0),
    [chartData],
  );

  const yScale = useMemo(() => buildYScale(peakValue, 5), [peakValue]);

  const frame = useMemo<ChartFrame>(
    () => ({ width: size.width, height: size.height, padding: PADDING }),
    [size.width, size.height],
  );

  const points = useMemo(
    () => toChartPoints(chartData, frame, yScale.domainMax),
    [chartData, frame, yScale.domainMax],
  );

  const areaPath = useMemo(() => {
    const baselineY = frame.height - frame.padding.bottom;
    return buildAreaPath(points, baselineY);
  }, [points, frame.height, frame.padding.bottom]);

  const linePath = useMemo(() => buildLinePath(points), [points]);

  const xTicks = useMemo(
    () => buildXTicks(rawData, size.width),
    [rawData, size.width],
  );

  const xTickPositions = useMemo(() => {
    if (rawData.length < 2) return [] as Array<{ ts: number; x: number }>;

    const minTs = rawData[0].ts;
    const maxTs = rawData[rawData.length - 1].ts;
    const span = Math.max(1, maxTs - minTs);
    const innerWidth = Math.max(
      1,
      frame.width - frame.padding.left - frame.padding.right,
    );

    return xTicks.map((ts) => ({
      ts,
      x: frame.padding.left + ((ts - minTs) / span) * innerWidth,
    }));
  }, [rawData, xTicks, frame]);

  const hoverPoint = hoveredIndex !== null ? points[hoveredIndex] : null;

  const tooltipStyle = useMemo(() => {
    if (!hoverPoint) return undefined;

    const margin = 8;
    const tooltipWidth = 150;
    const tooltipHeight = 64;

    const left = Math.max(
      margin,
      Math.min(
        hoverPoint.x - tooltipWidth / 2,
        frame.width - tooltipWidth - margin,
      ),
    );

    const top =
      hoverPoint.y > frame.height / 2
        ? Math.max(margin, hoverPoint.y - tooltipHeight - 12)
        : Math.min(frame.height - tooltipHeight - margin, hoverPoint.y + 12);

    return { left, top };
  }, [hoverPoint, frame.width, frame.height]);

  const moveRafRef = useRef(0);

  const clearHover = useCallback(() => {
    setHoveredIndex(null);
  }, []);

  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (points.length === 0) return;

      const rect = event.currentTarget.getBoundingClientRect();
      const nextX = event.clientX - rect.left;

      if (moveRafRef.current) cancelAnimationFrame(moveRafRef.current);
      moveRafRef.current = requestAnimationFrame(() => {
        const index = findClosestPointIndexByX(points, nextX);
        setHoveredIndex(index);
      });
    },
    [points],
  );

  useEffect(() => {
    return () => {
      if (moveRafRef.current) cancelAnimationFrame(moveRafRef.current);
    };
  }, []);

  useEffect(() => {
    setHoveredIndex(null);
  }, [days, username, pointBudget]);

  return (
    <>
      <svg
        viewBox={`0 0 ${frame.width} ${frame.height}`}
        className={s.chartSvg}
        aria-label="График трафика"
        role="img"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor="var(--color-chart)"
              stopOpacity={0.32}
            />
            <stop
              offset="70%"
              stopColor="var(--color-chart)"
              stopOpacity={0.08}
            />
            <stop
              offset="100%"
              stopColor="var(--color-chart)"
              stopOpacity={0}
            />
          </linearGradient>
        </defs>

        {yScale.ticks.map((tick) => {
          const baselineY = frame.height - frame.padding.bottom;
          const innerHeight = Math.max(
            1,
            frame.height - frame.padding.top - frame.padding.bottom,
          );
          const y = baselineY - (tick / yScale.domainMax) * innerHeight;

          return (
            <g key={tick}>
              <line
                x1={frame.padding.left}
                y1={y}
                x2={frame.width - frame.padding.right}
                y2={y}
                stroke="var(--color-border)"
                strokeOpacity={0.45}
                strokeDasharray="3 3"
              />
              <text
                x={frame.padding.left - 8}
                y={y + 3}
                textAnchor="end"
                className={s.axisLabel}
              >
                {formatYTick(tick)}
              </text>
            </g>
          );
        })}

        {xTickPositions.map((tick) => (
          <text
            key={tick.ts}
            x={tick.x}
            y={frame.height - 8}
            textAnchor="middle"
            className={s.axisLabel}
          >
            {formatXTick(tick.ts, days)}
          </text>
        ))}

        <path d={areaPath} fill={`url(#${gradientId})`} />

        <path
          d={linePath}
          fill="none"
          stroke="var(--color-chart)"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          className={s.line}
        />

        {hoverPoint && (
          <>
            <line
              x1={hoverPoint.x}
              y1={frame.padding.top}
              x2={hoverPoint.x}
              y2={frame.height - frame.padding.bottom}
              stroke="var(--color-chart)"
              strokeOpacity={0.35}
              strokeDasharray="4 4"
            />
            <circle
              cx={hoverPoint.x}
              cy={hoverPoint.y}
              r={4}
              fill="var(--color-chart)"
              stroke="var(--color-surface-modal)"
              strokeWidth={2}
            />
          </>
        )}
      </svg>

      <div
        className={s.chartOverlay}
        onPointerMove={handlePointerMove}
        onPointerEnter={handlePointerMove}
        onPointerLeave={clearHover}
        onPointerCancel={clearHover}
      />

      {hoverPoint && tooltipStyle && (
        <div className={s.tooltipRoot} style={tooltipStyle}>
          <p className={s.tooltipLabel}>
            {formatTooltipLabel(hoverPoint.ts, days)}
          </p>
          <p className={s.tooltipValue}>{formatTraffic(hoverPoint.delta_gb)}</p>
        </div>
      )}
    </>
  );
}
