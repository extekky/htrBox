import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import { flushSync } from "react-dom";

const shown = { opacity: "1", transform: "translateY(0)" };
const hidden = { opacity: "0", transform: "translateY(14px)" };

export function useContentTransition<T>(
  ref: RefObject<HTMLElement | null>,
  target: T,
  page = false,
) {
  const [displayed, setDisplayed] = useState(target);
  const motion = useRef<Animation | null>(null);

  useLayoutEffect(() => {
    return () => {
      motion.current?.cancel();
      motion.current = null;
    };
  }, []);

  useLayoutEffect(() => {
    const node = ref.current;
    const previous = motion.current;
    if (!node || (!previous && displayed === target)) return;

    let from = shown;
    if (previous) {
      const { opacity, transform } = getComputedStyle(node);
      from = { opacity, transform };
      previous.cancel();
      motion.current = null;
      delete node.dataset.transitioning;
    }

    const scrollTop = () => window.scrollTo({ top: 0, behavior: "instant" });
    if (
      !node.animate ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      node.parentElement?.closest("[data-transitioning], [inert]")
    ) {
      if (page) scrollTop();
      setDisplayed(target);
      return;
    }

    function enter(element: HTMLElement, start = hidden) {
      element.dataset.transitioning = "enter";
      const animation = element.animate([start, shown], {
        duration: 225,
        easing: "cubic-bezier(.25,.55,.3,1)",
      });
      motion.current = animation;
      animation.onfinish = () => {
        if (motion.current !== animation) return;
        delete element.dataset.transitioning;
        motion.current = null;
      };
    }

    if (displayed === target) {
      enter(node, from);
      return;
    }

    const scrollStart = page ? Math.max(0, window.scrollY) : 0;
    node.dataset.transitioning = "exit";
    const exit = node.animate([from, hidden], {
      duration: scrollStart > 0 ? 220 : 145,
      easing: "ease-in-out",
      fill: "forwards",
    });
    motion.current = exit;

    function scrollWithExit() {
      if (motion.current !== exit || ref.current !== node) return;
      const progress = exit.effect?.getComputedTiming().progress ?? 0;
      window.scrollTo({ top: scrollStart * (1 - progress), behavior: "instant" });
      if (progress < 1) requestAnimationFrame(scrollWithExit);
    }
    if (scrollStart > 0) requestAnimationFrame(scrollWithExit);

    exit.onfinish = () => {
      if (motion.current !== exit || ref.current !== node) return;
      if (page) scrollTop();
      flushSync(() => setDisplayed(target));
      exit.cancel();
      delete node.dataset.transitioning;
      if (motion.current === exit && ref.current) enter(ref.current);
    };
    // Смена displayed завершает текущий переход, новый запускает только target.
  }, [target, ref, page]);

  return displayed;
}
