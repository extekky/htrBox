import type { TrafficPoint } from "@/lib/trafficModel";
import type { TrafficDays } from "@/hooks/useTraffic";

export function groupTraffic(data: TrafficPoint[], days: TrafficDays) {
  const hours = days === 1 ? 1 : days <= 3 ? 3 : 6;
  const duration = hours * 3600000;
  const bars: { start: number; end: number; gb: number }[] = [];
  // Границы интервалов привязаны к московской полуночи. Крайние
  // интервалы могут быть неполными при скользящем окне запроса.
  const offset = 3 * 3600000;
  for (const { ts, delta_gb } of data) {
    const end = (Math.floor((ts + offset) / duration) + 1) * duration - offset;
    const last = bars[bars.length - 1];
    if (last && last.end === end) last.gb += delta_gb;
    else bars.push({ start: ts, end, gb: delta_gb });
  }
  if (bars.length) {
    const last = bars[bars.length - 1];
    last.end = Math.min(last.end, data[data.length - 1].ts + 300000);
  }
  return { hours, bars };
}
