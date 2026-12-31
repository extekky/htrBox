import { Reveal } from "@/components/ui/Reveal";
import { ContentTransition } from "@/components/ui/ContentTransition";
import { Ban, ChevronDown } from "lucide-react";

import { ListSearch } from "@/components/dashboard/ListSearch";
import { Spinner } from "@/components/ui/Spinner";
import {
  DropDownMenu,
  DropDownMenuTrigger,
  DropDownMenuContent,
  DropDownMenuGroup,
  DropDownMenuItem,
} from "@/components/ui/DropDownMenu";
import s from "./UserTableToolbar.module.css";

// -------------------------------------------------------------
// Типы и константы фильтрации
// -------------------------------------------------------------

export type StatusFilter =
  | "all"
  | "active"
  | "blocked"
  | "inactive"
  | "expiring";

export const STATUS_OPTIONS: Array<{ value: StatusFilter; label: string }> = [
  { value: "all", label: "Все" },
  { value: "active", label: "Активные" },
  { value: "blocked", label: "Бан" },
  { value: "inactive", label: "Неактивные" },
  { value: "expiring", label: "Истекают за 7 дней" },
];

// -------------------------------------------------------------
// Интерфейсы
// -------------------------------------------------------------

interface UserTableToolbarProps {
  total: number;
  filtered: number;
  selectedCount: number;
  search: string;
  onSearchChange: (value: string) => void;
  statusFilter: StatusFilter;
  onStatusFilterChange: (value: StatusFilter) => void;
  onKick: () => void;
  kickPending: boolean;
}

// -------------------------------------------------------------
// Компонент панели инструментов таблицы пользователей
// -------------------------------------------------------------

/**
 * Панель инструментов для управления списком пользователей.
 *
 * - Поиск по имени в реальном времени.
 * - Фильтрация по статусу (активные, в бане и т.д.).
 * - Массовые действия (отключение выбранных пользователей).
 * - Отображение счетчика результатов.
 */
export function UserTableToolbar({
  total,
  filtered,
  selectedCount,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  onKick,
  kickPending,
}: UserTableToolbarProps) {
  const currentLabel =
    STATUS_OPTIONS.find((o) => o.value === statusFilter)?.label ?? "Все";

  return (
    <div className={s.root}>
      <ListSearch
        label="Поиск по имени"
        value={search}
        onChange={onSearchChange}
      />
      {/* Выпадающий список фильтра по статусу */}
      <DropDownMenu>
        <DropDownMenuTrigger
          className={s.filterTrigger}
          aria-label={`Фильтр по статусу: ${currentLabel}`}
        >
          <ContentTransition as="span" changeKey={statusFilter}>
            {currentLabel}
          </ContentTransition>
          <ChevronDown size={14} className={s.filterChevron} />
        </DropDownMenuTrigger>
        <DropDownMenuContent className={s.filterContent}>
          <DropDownMenuGroup>
            {STATUS_OPTIONS.map((option) => (
              <DropDownMenuItem
                key={option.value}
                onSelect={() => onStatusFilterChange(option.value)}
                data-active={option.value === statusFilter}
                className={s.filterItemActive}
              >
                {option.label}
              </DropDownMenuItem>
            ))}
          </DropDownMenuGroup>
        </DropDownMenuContent>
      </DropDownMenu>

      {/* Правая часть: кнопка массового отключения и счетчик */}
      <div className={s.right}>
        <Reveal open={selectedCount > 0}>
          <button
            type="button"
            onClick={onKick}
            disabled={kickPending || !selectedCount}
            className={s.kickButton}
            aria-label={`Заблокировать ${selectedCount} выбранных пользователей`}
          >
            {kickPending ? (
              <Spinner size="sm" className={s.kickSpinner} />
            ) : (
              <Ban size={16} />
            )}
            <span>Заблокировать {selectedCount}</span>
          </button>
        </Reveal>

        {/* Счетчик результатов */}
        <span role="status" className={s.counter}>
          {filtered === total ? `Всего: ${total}` : `${filtered} из ${total}`}
        </span>
      </div>
    </div>
  );
}
