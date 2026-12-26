import * as React from "react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { CheckIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import s from "./CheckBox.module.css";

// -------------------------------------------------------------
// Компонент CheckBox
// Базируется на Radix UI Checkbox Primitive.
// -------------------------------------------------------------

/**
 * Кастомный чекбокс с поддержкой состояний (checked, disabled, invalid).
 */
function CheckBox({
  className,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(s.root, className)}
      {...props}
    >
      {/* Индикатор выбора (появляется при checked) */}
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className={s.indicator}
      >
        <CheckIcon className={s.icon} />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { CheckBox };
