import {
  createContext,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import s from "./Modal.module.css";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  size?: "sm" | "md" | "lg";
  footer?: ReactNode;
  children?: ReactNode;
  className?: string;
  loading?: boolean;
  confirm?: boolean;
}

const ParentScreen = createContext<RefObject<HTMLDivElement | null> | null>(
  null,
);

export function Modal({ open, ...props }: ModalProps) {
  return open ? <Screen {...props} /> : null;
}

function Screen({
  onClose,
  title,
  description,
  size = "md",
  footer,
  children,
  className,
  loading,
  confirm,
}: Omit<ModalProps, "open">) {
  const parent = useContext(ParentScreen);
  const screen = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const id = useId();
  const press = useRef<{
    time: number;
    x: number;
    y: number;
    field: HTMLElement | null;
  } | null>(null);

  // Вложенное подтверждение временно убирает из потока только родительский экран.
  useLayoutEffect(() => {
    const previous = parent?.current ?? document.getElementById("root")!;
    const focus = document.activeElement;
    const { scrollX, scrollY } = window;
    previous.inert = true;
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
    return () => {
      previous.inert = false;
      if (focus instanceof HTMLElement) focus.focus({ preventScroll: true });
      window.scrollTo(scrollX, scrollY);
    };
  }, [parent]);

  // В Safari касание кнопки не всегда переносит фокус на неё.
  useLayoutEffect(() => {
    function escape(event: KeyboardEvent) {
      if (
        event.key !== "Escape" ||
        event.isComposing ||
        screen.current?.inert ||
        event.defaultPrevented
      )
        return;
      event.preventDefault();
      if (!loading) onClose();
    }
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [onClose, loading]);

  return createPortal(
    <ParentScreen.Provider value={screen}>
      <div
        ref={screen}
        className={s.screen}
        role={confirm ? "alertdialog" : "dialog"}
        aria-modal="true"
        aria-labelledby={id}
        aria-describedby={description ? id + "-description" : undefined}
        onPointerDown={(event) => {
          event.stopPropagation();
          press.current = null;
          if (
            loading ||
            event.target !== event.currentTarget ||
            !event.isPrimary ||
            event.button !== 0
          )
            return;
          const active = document.activeElement;
          press.current = {
            time: event.timeStamp,
            x: event.clientX,
            y: event.clientY,
            field:
              event.pointerType === "touch" &&
              (active instanceof HTMLInputElement ||
                active instanceof HTMLTextAreaElement)
                ? active
                : null,
          };
        }}
        onPointerMove={(event) => {
          const start = press.current;
          if (
            start &&
            Math.hypot(event.clientX - start.x, event.clientY - start.y) > 10
          )
            press.current = null;
        }}
        onPointerCancel={() => {
          press.current = null;
        }}
        onClick={(event) => {
          event.stopPropagation();
          const start = press.current;
          press.current = null;
          if (
            !start ||
            loading ||
            event.target !== event.currentTarget ||
            event.timeStamp - start.time >= 500
          )
            return;
          if (start.field) start.field.blur();
          else onClose();
        }}
      >
        <div className={cn(s.content, s[size], className)}>
          <header className={s.header}>
            <div>
              <h2 id={id} ref={heading} tabIndex={-1} className={s.title}>
                {title}
              </h2>
              {description && (
                <p id={id + "-description"} className={s.description}>
                  {description}
                </p>
              )}
            </div>
            {!footer && !confirm && (
              <button
                type="button"
                className={s.closeBtn}
                aria-label="Закрыть"
                disabled={loading}
                onClick={onClose}
              >
                <X size={18} />
              </button>
            )}
          </header>
          {children}
          {footer && <footer className={s.footer}>{footer}</footer>}
        </div>
      </div>
    </ParentScreen.Provider>,
    document.body,
  );
}
