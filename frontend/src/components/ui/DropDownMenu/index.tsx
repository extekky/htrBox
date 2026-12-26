/**
 * Radix UI DropdownMenu — переиспользуемые примитивы выпадающего меню
 *
 *   - DropDownMenu          — корневой компонент, управляет состоянием открытия
 *   - DropDownMenuPortal    — рендерит содержимое вне DOM-дерева родителя
 *   - DropDownMenuTrigger   — элемент, открывающий меню по клику
 *   - DropDownMenuContent   — контейнер с анимацией появления/скрытия
 *   - DropDownMenuGroup     — группировка пунктов меню
 *   - DropDownMenuLabel     — некликабельный заголовок группы
 *   - DropDownMenuItem      — кликабельный пункт меню
 *   - DropDownMenuSeparator — горизонтальный разделитель между пунктами
 *
 */

import * as React from "react";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import { cn } from "@/lib/cn";
import s from "./DropDownMenu.module.css";

function DropDownMenu({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Root>) {
  return <DropdownMenuPrimitive.Root data-slot="dropdown-menu" {...props} />;
}

function DropDownMenuPortal({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Portal>) {
  return (
    <DropdownMenuPrimitive.Portal data-slot="dropdown-menu-portal" {...props} />
  );
}

function DropDownMenuTrigger({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Trigger>) {
  return (
    <DropdownMenuPrimitive.Trigger
      data-slot="dropdown-menu-trigger"
      {...props}
    />
  );
}

// sideOffset=4 — отступ между триггером и выпадающим меню (в пикселях)
function DropDownMenuContent({
  className,
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Content>) {
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        data-slot="dropdown-menu-content"
        sideOffset={sideOffset}
        className={cn(s.content, className)}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  );
}

function DropDownMenuGroup({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Group>) {
  return (
    <DropdownMenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />
  );
}

// inset=true — добавляет левый отступ для выравнивания с пунктами, имеющими иконку
function DropDownMenuItem({
  className,
  inset,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Item> & {
  inset?: boolean;
}) {
  return (
    <DropdownMenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-inset={inset}
      className={cn(s.item, className)}
      {...props}
    />
  );
}

// inset=true — добавляет левый отступ для выравнивания заголовка с пунктами
function DropDownMenuLabel({
  className,
  inset,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Label> & {
  inset?: boolean;
}) {
  return (
    <DropdownMenuPrimitive.Label
      data-slot="dropdown-menu-label"
      data-inset={inset}
      className={cn(s.label, className)}
      {...props}
    />
  );
}

function DropDownMenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Separator>) {
  return (
    <DropdownMenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn(s.separator, className)}
      {...props}
    />
  );
}

export {
  DropDownMenu,
  DropDownMenuPortal,
  DropDownMenuTrigger,
  DropDownMenuContent,
  DropDownMenuGroup,
  DropDownMenuLabel,
  DropDownMenuItem,
  DropDownMenuSeparator,
};
