import { useState } from "react";
import { Plus } from "lucide-react";

import { UserTable } from "@/components/users/UserTable";
import { UserCreateModal } from "@/components/users/UserCreateModal";
import { UserEditModal } from "@/components/users/UserEditModal";
import { PageCard } from "@/components/layout/PageCard";
import { useUsers } from "@/hooks/useUsers";
import s from "@/styles/listPage.module.css";

// -------------------------------------------------------------
// Страница управления пользователями
// -------------------------------------------------------------

/**
 * Основной компонент страницы пользователей в админ-панели.
 *
 * - Отображает таблицу всех пользователей системы.
 * - Управляет состоянием модальных окон создания и редактирования.
 * - Позволяет быстро добавлять новых пользователей через кнопку в шапке.
 */
export function UsersPage() {
  const [showCreate, setShowCreate] = useState(false);
  const [editingName, setEditingName] = useState<string | null>(null);
  const { data: users } = useUsers();
  const editingUser = users?.find((user) => user.username === editingName);

  return (
    <>
      <div className={s.root}>
        <PageCard
          title="Люди"
          meta={
            <button
              onClick={() => setShowCreate(true)}
              className={s.createButton}
            >
              <Plus size={16} aria-hidden />
              Добавить
            </button>
          }
        >
          <UserTable onEdit={(user) => setEditingName(user.username)} />
        </PageCard>
      </div>

      {/* Модальные окна */}
      {showCreate && <UserCreateModal onClose={() => setShowCreate(false)} />}

      {editingUser && (
        <UserEditModal
          key={editingUser.role}
          user={editingUser}
          onClose={() => setEditingName(null)}
        />
      )}
    </>
  );
}
