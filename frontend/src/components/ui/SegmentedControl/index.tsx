import { TabHighlight } from "@/components/ui/TabHighlight";
import { useTabHighlight } from "@/hooks/useTabHighlight";
import periodStyles from "@/components/traffic/TrafficChart/TrafficPeriod.module.css";
import s from "./SegmentedControl.module.css";

interface Props<T extends string> {
  label: string;
  panelId?: string;
  options: readonly (readonly [T, string])[];
  value: T;
  onChange: (value: T) => void;
}

export function SegmentedControl<T extends string>({
  label,
  panelId,
  options,
  value,
  onChange,
}: Props<T>) {
  const track = useTabHighlight<HTMLDivElement>(value);
  const item = panelId ? s.periodButton : s.item;
  return (
    <div
      className={panelId ? undefined : s.root}
      role={panelId ? "tablist" : "group"}
      aria-label={label}
    >
      <div className={panelId ? periodStyles.tabs : s.track} ref={track}>
        {options.map(([id, text], index) => (
          <button
            key={id}
            className={item}
            type="button"
            {...(panelId
              ? {
                  role: "tab",
                  "aria-selected": value === id,
                  "aria-controls": panelId,
                  id: `${panelId}-${id}`,
                  tabIndex: value === id ? 0 : -1,
                }
              : { "aria-pressed": value === id })}
            onClick={() => onChange(id)}
            onKeyDown={(event) => {
              const n = options.length;
              const next = {
                ArrowLeft: (index + n - 1) % n,
                ArrowRight: (index + 1) % n,
                Home: 0,
                End: n - 1,
              }[event.key];
              if (typeof next !== "number") return;
              event.preventDefault();
              track.current?.querySelectorAll("button")[next]?.focus();
              onChange(options[next][0]);
            }}
          >
            {text}
          </button>
        ))}
        <TabHighlight>
          {options.map(([id, text]) => (
            <span key={id} className={item}>
              {text}
            </span>
          ))}
        </TabHighlight>
      </div>
    </div>
  );
}
