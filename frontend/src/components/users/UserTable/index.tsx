import { ContentTransition } from "@/components/ui/ContentTransition";
import { useState, useMemo } from "react";
import { Users } from "lucide-react";

import { CheckBox } from "@/components/ui/CheckBox";
import { useSearchParams } from "wouter";
import list from "@/styles/listPage.module.css";
import {
  UserTableToolbar,
  STATUS_OPTIONS,
  type StatusFilter,
} from "@/components/users/UserTableToolbar";
import { UserRow } from "@/components/users/UserRow";
import { UserViewModal } from "@/components/users/UserViewModal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

import { useUsers, useDeleteUser, useKickUsers } from "@/hooks/useUsers";
import { useToast } from "@/hooks/useToast";

import { expiresSoon } from "@/lib/formatters";

import type { UserResponse } from "@/api/types";
import s from "./UserTable.module.css";

// -------------------------------------------------------------
// Вспомогательные компоненты
// -------------------------------------------------------------

function EmptyState({
  search,
  statusFilter,
}: {
  search: string;
  statusFilter: StatusFilter;
}) {
  const isFiltered = search !== "" || statusFilter !== "all";
  return (
    <tr>
      <td colSpan={6}>
        <div className={s.emptyWrap}>
          <div className={s.emptyIconWrap}>
            <Users size={28} className={s.emptyIcon} />
          </div>
          <div>
            <p className={s.emptyTitle}>
              {isFiltered ? "Нет совпадений" : "Нет пользователей"}
            </p>
            <p className={s.emptyHint}>
              {isFiltered
                ? "Измените имя или выберите другой статус"
                : "Создайте первого пользователя"}
            </p>
          </div>
        </div>
      </td>
    </tr>
  );
}

// -------------------------------------------------------------
// Вспомогательные функции
// -------------------------------------------------------------

/**
 * Проверяет, соответствует ли пользователь заданному фильтру и поисковому запросу.
 */
function matchesFilter(
  user: UserResponse,
  filter: StatusFilter,
  search: string,
): boolean {
  const searchLower = search.toLowerCase();
  if (search && !user.username.toLowerCase().includes(searchLower)) {
    return false;
  }

  switch (filter) {
    case "active":
      return user.active && user.allowed;
    case "blocked":
      return !user.allowed;
    case "inactive":
      return !user.active;
    case "expiring":
      return expiresSoon(user.expires_at);
    default:
      return true;
  }
}

// -------------------------------------------------------------
// Интерфейсы
// -------------------------------------------------------------

interface UserTableProps {
  onEdit: (user: UserResponse) => void;
}

// -------------------------------------------------------------
// Основной компонент
// -------------------------------------------------------------

/**
 * Таблица управления пользователями.
 *
 * - Показывает скелетон во время загрузки.
 * - Поддерживает одиночный и массовый выбор через чекбоксы.
 * - Позволяет редактировать, удалять и кикать пользователей.
 */
export function UserTable({ onEdit }: UserTableProps) {
  // Данные и API-мутации
  const { data: users = [], isLoading, isError, refetch } = useUsers();
  const deleteUser = useDeleteUser();
  const kickUsers = useKickUsers();
  const { success, error } = useToast();

  // Состояние фильтрации и поиска
  const [search, setSearch] = useState("");
  const [params, setParams] = useSearchParams();
  const statusFilter =
    STATUS_OPTIONS.find((option) => option.value === params.get("status"))
      ?.value ?? "all";

  // Состояние выбора пользователей
  const [selectedUsernames, setSelectedUsernames] = useState<Set<string>>(
    new Set(),
  );

  // Состояние диалогов подтверждения
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [viewTarget, setViewTarget] = useState<UserResponse | null>(null);
  const [showKickConfirm, setShowKickConfirm] = useState(false);

  // Отфильтрованный список пользователей (мемоизирован)
  const filteredUsers = useMemo(
    () =>
      users.filter((user) => matchesFilter(user, statusFilter, search.trim())),
    [users, statusFilter, search],
  );

  const selected = filteredUsers.filter((user) =>
    selectedUsernames.has(user.username),
  );
  const allSelected =
    filteredUsers.length > 0 && selected.length === filteredUsers.length;

  // -------------------------------------------------------------
  // Обработчики выбора
  // -------------------------------------------------------------

  const toggleSelection = (username: string) => {
    setSelectedUsernames((prev) => {
      const next = new Set(prev);
      next.has(username) ? next.delete(username) : next.add(username);
      return next;
    });
  };

  const toggleAll = () => {
    setSelectedUsernames(
      allSelected ? new Set() : new Set(filteredUsers.map((u) => u.username)),
    );
  };

  // -------------------------------------------------------------
  // Обработчики действий
  // -------------------------------------------------------------

  /** Удаление одного пользователя. */
  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    deleteUser.mutate(deleteTarget, {
      onSuccess: () => {
        success("Пользователь удалён", deleteTarget);
        setSelectedUsernames((previous) => {
          const next = new Set(previous);
          next.delete(deleteTarget);
          return next;
        });
      },
      onError: (e) => error("Не удалось удалить пользователя", e.message),
      onSettled: () => setDeleteTarget(null),
    });
  };

  /** Массовое отключение (кик) выбранных пользователей. */
  const handleKickConfirm = () => {
    const usernames = selected.map((user) => user.username);
    if (usernames.length === 0) return;

    kickUsers.mutate(usernames, {
      onSuccess: ({ blocked_in_db, kick_errors }) => {
        const message = `Заблокировано: ${blocked_in_db}`;
        if (kick_errors?.length) {
          error(
            message,
            `Не удалось завершить подключения на серверах: ${kick_errors.length}`,
          );
        } else {
          success(message);
        }
        setShowKickConfirm(false);
        setSelectedUsernames(new Set());
      },
      onError: (err: unknown) => {
        const message =
          err instanceof Error ? err.message : "Неизвестная ошибка";
        error("Ошибка блокировки пользователей", message);
        setShowKickConfirm(false);
      },
    });
  };

  function renderBody() {
    if (isLoading) {
      return Array.from({ length: 6 }).map((_, i) => (
        <tr className={s.skeletonRow} key={i} aria-hidden="true">
          <td />
        </tr>
      ));
    }
    if (filteredUsers.length === 0) {
      return <EmptyState search={search} statusFilter={statusFilter} />;
    }
    return filteredUsers.map((user) => (
      <UserRow
        key={user.username}
        user={user}
        selected={selectedUsernames.has(user.username)}
        onToggleSelect={toggleSelection}
        onView={(user) => setViewTarget(user)}
        onEdit={onEdit}
        onDelete={(username) => setDeleteTarget(username)}
      />
    ));
  }

  if (isError && !users.length) {
    return (
      <div className={list.error} role="alert">
        Не удалось загрузить пользователей
        <button className={list.retry} onClick={() => void refetch()}>
          Повторить
        </button>
      </div>
    );
  }

  return (
    <div className={s.root}>
      {/* Панель инструментов */}

      <UserTableToolbar
        total={users.length}
        filtered={filteredUsers.length}
        selectedCount={selected.length}
        search={search}
        onSearchChange={(value) => {
          setSearch(value);
          setSelectedUsernames(new Set());
        }}
        statusFilter={statusFilter}
        onStatusFilterChange={(status) => {
          setParams(status === "all" ? {} : { status }, { replace: true });
          setSelectedUsernames(new Set());
        }}
        onKick={() => setShowKickConfirm(true)}
        kickPending={kickUsers.isPending}
      />

      <div className={s.tableWrap}>
        <table className={s.table}>
          <thead className={s.head}>
            <tr>
              <th className={s.thCheck}>
                <CheckBox
                  checked={allSelected}
                  disabled={!filteredUsers.length}
                  onCheckedChange={toggleAll}
                  aria-label="Выбрать всех пользователей в списке"
                />
              </th>
              <th className={s.th}>Выбрать всех</th>
              <th className={s.heading}>Трафик</th>
              <th className={s.heading}>Статус</th>
              <th className={s.heading}>Подписка</th>
              <th className={s.heading}>Действия</th>
            </tr>
          </thead>
          <ContentTransition
            as="tbody"
            changeKey={isLoading ? "loading" : JSON.stringify(filteredUsers.map((user) => user.username))}
          >
            {renderBody()}
          </ContentTransition>
        </table>
      </div>

      {viewTarget && (
        <UserViewModal user={viewTarget} onClose={() => setViewTarget(null)} />
      )}

      {/* Диалог подтверждения удаления */}
      <ConfirmDialog
        scrollDescription
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        title="Удалить пользователя?"
        description={
          deleteTarget
            ? `Пользователь «${deleteTarget}» и все связанные данные будут удалены без возможности восстановления.`
            : ""
        }
        confirmLabel="Удалить"
        variant="destructive"
        loading={deleteUser.isPending}
      />

      {/* Диалог подтверждения массового отключения */}
      <ConfirmDialog
        scrollDescription
        open={showKickConfirm && selected.length > 0}
        onClose={() => setShowKickConfirm(false)}
        onConfirm={handleKickConfirm}
        title="Заблокировать выбранных?"
        description={`Потеряют доступ к VPN и будут отключены: ${selected.map((u) => u.username).join(", ")}.`}
        confirmLabel="Заблокировать"
        variant="destructive"
        loading={kickUsers.isPending}
      />
    </div>
  );
}
