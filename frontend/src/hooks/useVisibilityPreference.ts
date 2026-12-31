import { useSyncExternalStore } from "react";
import { useToast } from "@/hooks/useToast";

type Feature = "garland" | "trafficChart" | `trialHint.${string}`;

function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener("htrbox:visibility", notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener("htrbox:visibility", notify);
  };
}

function readVisibility(key: string) {
  try {
    return localStorage.getItem(key) !== "false";
  } catch {
    return true;
  }
}

export function useVisibilityPreference(feature: Feature) {
  const key = `htrbox.${feature}.visible`;
  const visible = useSyncExternalStore(subscribe, () => readVisibility(key));
  const toast = useToast();

  function setVisible(value: boolean) {
    try {
      localStorage.setItem(key, String(value));
      // Событие storage приходит только в другие вкладки.
      window.dispatchEvent(new Event("htrbox:visibility"));
    } catch {
      toast.error(
        "Не удалось сохранить настройку",
        "Хранилище браузера недоступно",
      );
    }
  }

  return [visible, setVisible] as const;
}
