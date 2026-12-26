import { useState, useEffect } from "react";
import { msUntil, msToTimeComponents } from "@/lib/formatters";

/**
 * Возвращает оставшееся время до указанной ISO-даты,
 * обновляясь каждые 60 секунд.
 * Возвращает null если дата не задана или уже прошла.
 */
export function useLiveCountdown(iso: string | null | undefined) {
  const calc = () => {
    if (!iso) return null;
    const ms = msUntil(iso);
    if (!ms || ms <= 0) return null;
    return msToTimeComponents(ms);
  };

  const [time, setTime] = useState(calc);

  useEffect(() => {
    if (!iso) return;
    const tick = () => setTime(calc());
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, [iso]);

  return time;
}
