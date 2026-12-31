import { createElement, useRef, useState, type RefObject, type HTMLAttributes } from "react";
import { useContentTransition } from "@/hooks/useContentTransition";

interface Props extends HTMLAttributes<HTMLElement> {
  as?: "div" | "span" | "p" | "tbody" | "ol";
  elementRef?: RefObject<HTMLElement | null>;
  changeKey: string | number;
}

// Пока уходит старый блок, сохраняем его содержимое и классы.
// При неизменном ключе обычные обновления React проходят сразу.
export function ContentTransition(input: Props) {
  const { changeKey, elementRef } = input;
  const localRef = useRef<HTMLElement>(null);
  const ref = elementRef ?? localRef;
  const displayed = useContentTransition(ref, changeKey);
  const [last, setLast] = useState(input);
  const exiting = displayed !== changeKey;
  if (!exiting && last !== input) setLast(input);
  const { as = "div", changeKey: _, elementRef: _ref, ...props } = exiting ? last : input;
  return createElement(as, {
    ...props,
    ref,
    inert: exiting || props.inert,
  });
}
