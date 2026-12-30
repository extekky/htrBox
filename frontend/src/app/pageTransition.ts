import { flushSync } from "react-dom";
import type { RouterProps } from "wouter";

let active: ViewTransition | undefined;

export const pageTransition: NonNullable<RouterProps["aroundNav"]> = (
  navigate,
  to,
  options,
) => {
  const root = document.documentElement;
  active?.skipTransition();
  active = undefined;
  delete root.dataset.pageTransition;

  if (
    !document.startViewTransition ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    options?.replace ||
    options?.transition === false ||
    new URL(to, location.href).pathname === location.pathname
  ) {
    navigate(to, options);
    return;
  }

  root.dataset.pageTransition = "capture";
  const transition = document.startViewTransition(() => {
    // При быстром переключении отложенный переход уже мог устареть.
    if (active !== transition) return;
    // Снимок нужен только для ухода. Новая страница сама выполняет pageEnter.
    root.dataset.pageTransition = "exit";
    flushSync(() => navigate(to, options));
  });
  active = transition;
  // При изменении размера окна браузер может пропустить снимок.
  // В этом случае маршрут всё равно обновится, а pageEnter отработает сам.
  void transition.ready.catch(() => {});
  void transition.finished.finally(() => {
    if (active !== transition) return;
    active = undefined;
    delete root.dataset.pageTransition;
  });
};
