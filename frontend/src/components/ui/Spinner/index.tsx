import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { type ComponentPropsWithoutRef } from "react";
import s from "./Spinner.module.css";

// -------------------------------------------------------------
// Типы
// -------------------------------------------------------------

interface SpinnerProps extends ComponentPropsWithoutRef<"svg"> {
  size?: "sm" | "md" | "lg" | "xl";
}

// -------------------------------------------------------------
// Компонент
// -------------------------------------------------------------

/**
 * Анимированный индикатор загрузки на базе иконки Loader2.
 *
 * @example
 * <Spinner size="lg" />
 */
function Spinner({ className, size = "md", ...props }: SpinnerProps) {
  return (
    <Loader2
      role="status"
      aria-label="Загрузка"
      className={cn(s[size], s.base, className)}
      {...props}
    />
  );
}

export { Spinner };
