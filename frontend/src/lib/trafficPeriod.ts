export const trafficPeriods = [1, 3, 7] as const;
export type TrafficPeriod = (typeof trafficPeriods)[number];

const storageKey = "htrbox.trafficPeriod";

export function getTrafficPeriod(): TrafficPeriod {
  try {
    const saved = Number(localStorage.getItem(storageKey));
    return trafficPeriods.find((days) => days === saved) ?? 3;
  } catch {
    return 3;
  }
}

export function saveTrafficPeriod(days: TrafficPeriod) {
  localStorage.setItem(storageKey, String(days));
}
