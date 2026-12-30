import { TabHighlight } from "@/components/ui/TabHighlight";
import { useTabHighlight } from "@/hooks/useTabHighlight";
import { trafficPeriods, type TrafficPeriod } from "@/lib/trafficPeriod";
import s from "./TrafficPeriod.module.css";

export const periodText: Record<TrafficPeriod, string> = {
  1: "1 день",
  3: "3 дня",
  7: "7 дней",
};

type Props = {
  value: TrafficPeriod;
  onChange: (days: TrafficPeriod) => void;
} & (
  | { chart: { uid: string; panelId: string }; labelledBy?: never }
  | { chart?: never; labelledBy: string }
);

export function TrafficPeriodSwitch({ value, onChange, chart, labelledBy }: Props) {
  const track = useTabHighlight<HTMLDivElement>(value);
  return (
    <div
      ref={track}
      className={s.tabs}
      role={chart ? "tablist" : "radiogroup"}
      aria-label={chart ? "Период графика трафика" : undefined}
      aria-labelledby={labelledBy}
    >
      {trafficPeriods.map((days, index) => (
        <button
          key={days}
          type="button"
          className={s.tabButton}
          aria-label={periodText[days]}
          {...(chart
            ? {
                role: "tab",
                id: `traffic-tab-${chart.uid}-${days}`,
                "aria-controls": chart.panelId,
                "aria-selected": value === days,
              }
            : { role: "radio", "aria-checked": value === days })}
          tabIndex={value === days ? 0 : -1}
          onClick={() => onChange(days)}
          onKeyDown={(event) => {
            const count = trafficPeriods.length;
            let next: number;
            if (event.key === "ArrowLeft" || (!chart && event.key === "ArrowUp"))
              next = (index + count - 1) % count;
            else if (event.key === "ArrowRight" || (!chart && event.key === "ArrowDown"))
              next = (index + 1) % count;
            else if (event.key === "Home") next = 0;
            else if (event.key === "End") next = count - 1;
            else return;
            event.preventDefault();
            track.current?.querySelectorAll("button")[next]?.focus();
            onChange(trafficPeriods[next]);
          }}
        >
          {days}
        </button>
      ))}
      <TabHighlight>
        {trafficPeriods.map((days) => (
          <span key={days} className={s.tabButton}>{days}</span>
        ))}
      </TabHighlight>
    </div>
  );
}
