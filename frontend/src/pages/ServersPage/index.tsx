import { useState } from "react";
import { Plus } from "lucide-react";

import { ServerTable } from "@/components/servers/ServerTable";
import {
  ServerCreateModal,
  ServerEditModal,
} from "@/components/servers/ServerForm";
import { PageCard } from "@/components/layout/PageCard";
import type { ServerAdminResponse } from "@/api/types";
import s from "@/styles/listPage.module.css";

// -------------------------------------------------------------
// Страница управления серверами
// -------------------------------------------------------------

/**
 * Компонент `ServersPage` отображает страницу управления VPN-серверами.
 * Предоставляет интерфейс для просмотра, создания и редактирования серверов.
 */
export function ServersPage() {
  const [showCreate, setShowCreate] = useState(false);
  const [editingServer, setEditingServer] =
    useState<ServerAdminResponse | null>(null);

  return (
    <>
      <div className={s.root}>
        <PageCard
          title="Серверы"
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
          <ServerTable onEdit={setEditingServer} />
        </PageCard>
      </div>

      {showCreate && <ServerCreateModal onClose={() => setShowCreate(false)} />}
      {editingServer && (
        <ServerEditModal
          server={editingServer}
          onClose={() => setEditingServer(null)}
        />
      )}
    </>
  );
}
