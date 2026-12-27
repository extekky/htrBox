import * as ToastPrimitives from "@radix-ui/react-toast";
import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { DEFAULT_TOAST_DURATION } from "@/lib/constants";
import { useToastStore } from "@/stores/toastStore";
import { selectIsAdmin, useAuthStore } from "@/stores/authStore";
import type { ToastItem, ToastVariant } from "@/stores/toastStore";
import { cn } from "@/lib/cn";
import s from "./Toaster.module.css";

// -------------------------------------------------------------
// Стили по вариантам — фон, рамка, цвет текста
// Палитра совпадает с токенами из getAccountStatus (@/lib/account)
// -------------------------------------------------------------

const VARIANT_ROOT: Record<ToastVariant, string> = {
  default: s.variantDefault,
  destructive: s.variantDestructive,
  success: s.variantSuccess,
};

// Прогресс-бар внизу тоста
const VARIANT_PROGRESS: Record<ToastVariant, string> = {
  default: s.progressDefault,
  destructive: s.progressDestructive,
  success: s.progressSuccess,
};

// -------------------------------------------------------------
// ToastViewport — точка монтирования уведомлений в DOM
// -------------------------------------------------------------

function ToastViewport() {
  const admin = useAuthStore(selectIsAdmin);
  return (
    <ToastPrimitives.Viewport
      label="Уведомления ({hotkey})"
      className={cn(s.viewport, admin && s.admin)}
    />
  );
}

// -------------------------------------------------------------
// ToastItem — одно уведомление
// -------------------------------------------------------------

type ToastItemProps = Required<Pick<ToastItem, "id" | "variant" | "duration">> &
  Pick<ToastItem, "title" | "description"> & { onRemove: (id: string) => void };

function ToastItem({
  id,
  title,
  description,
  variant = "default",
  duration = DEFAULT_TOAST_DURATION,
  onRemove,
}: ToastItemProps) {
  const [open, setOpen] = useState(true);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const remaining = useRef(duration);

  // Пауза Radix общая для всего viewport. Здесь у каждого тоста свой отсчёт.
  useEffect(() => {
    if (!open || keyboardFocus || duration === Infinity) return;
    const start = performance.now();
    const timer = window.setTimeout(() => setOpen(false), remaining.current);
    return () => {
      window.clearTimeout(timer);
      remaining.current = Math.max(
        0,
        remaining.current - (performance.now() - start),
      );
    };
  }, [open, keyboardFocus, duration]);

  useEffect(() => {
    if (open) return;
    // Резервное удаление, если браузер отменил анимацию или отключил её.
    const timer = window.setTimeout(() => onRemove(id), 350);
    return () => window.clearTimeout(timer);
  }, [open, id, onRemove]);

  return (
    <ToastPrimitives.Root
      open={open}
      duration={Infinity}
      onOpenChange={setOpen}
      onFocus={(event) =>
        setKeyboardFocus(event.target.matches(":focus-visible"))
      }
      onBlur={() => setKeyboardFocus(false)}
      onAnimationEnd={(event) => {
        if (!open && event.target === event.currentTarget) onRemove(id);
      }}
      data-paused={keyboardFocus || !open}
      className={cn(s.root, VARIANT_ROOT[variant])}
    >
      {duration !== Infinity && (
        <div
          aria-hidden="true"
          className={cn(s.progress, VARIANT_PROGRESS[variant])}
          style={{ animationDuration: `${duration}ms` }}
        />
      )}

      <div className={s.header}>
        {/* Текстовый блок */}
        <div className={s.body}>
          {title && (
            <ToastPrimitives.Title className={s.title}>
              {title}
            </ToastPrimitives.Title>
          )}
          {description && (
            <ToastPrimitives.Description className={s.description}>
              {description}
            </ToastPrimitives.Description>
          )}
        </div>

        {/* Кнопка закрытия */}
        <ToastPrimitives.Close
          aria-label="Закрыть уведомление"
          className={s.closeBtn}
        >
          <X className={s.closeIcon} />
        </ToastPrimitives.Close>
      </div>
    </ToastPrimitives.Root>
  );
}

// -------------------------------------------------------------
// Toaster — корневой компонент; монтируется один раз в App.tsx
// -------------------------------------------------------------

export function Toaster() {
  const { toasts, remove } = useToastStore();

  return (
    <ToastPrimitives.Provider label="Уведомление" swipeDirection="right">
      {toasts.map((toast) => (
        <ToastItem
          key={toast.id}
          id={toast.id}
          title={toast.title}
          description={toast.description}
          variant={toast.variant ?? "default"}
          duration={toast.duration ?? DEFAULT_TOAST_DURATION}
          onRemove={remove}
        />
      ))}
      <ToastViewport />
    </ToastPrimitives.Provider>
  );
}
