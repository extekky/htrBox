import { ContentTransition } from "@/components/ui/ContentTransition";
import { useState } from "react";
import { ListSearch } from "@/components/dashboard/ListSearch";
import list from "@/styles/listPage.module.css";
import { Server } from "lucide-react";
import { ServerRow } from "@/components/servers/ServerRow";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useServersAdmin, useDeleteServer } from "@/hooks/useServers";
import { useToast } from "@/hooks/useToast";
import type { ServerAdminResponse } from "@/api/types";
import s from "./ServerTable.module.css";

// -------------------------------------------------------------
// Вспомогательные компоненты
// -------------------------------------------------------------

function EmptyState({ filtered }: { filtered: boolean }) {
  return (
    <tr>
      <td colSpan={5}>
        <div className={s.emptyWrap}>
          <div className={s.emptyIconWrap}>
            <Server size={28} className={s.emptyIcon} />
          </div>
          <div>
            <p className={s.emptyTitle}>
              {filtered ? "Нет совпадений" : "Нет серверов"}
            </p>
            <p className={s.emptyHint}>
              {filtered
                ? "Попробуйте город, страну, IP, домен, название или протокол"
                : "Добавьте первый VPN-сервер"}
            </p>
          </div>
        </div>
      </td>
    </tr>
  );
}

// -------------------------------------------------------------
// Интерфейсы
// -------------------------------------------------------------

interface ServerTableProps {
  /** Функция обратного вызова при редактировании сервера. */
  onEdit: (server: ServerAdminResponse) => void;
}

// -------------------------------------------------------------
// Основной компонент
// -------------------------------------------------------------

/**
 * Таблица управления VPN-серверами.
 *
 * - Показывает скелетон во время загрузки.
 * - Позволяет редактировать и удалять серверы.
 * - Включает диалог подтверждения для удаления.
 */
export function ServerTable({ onEdit }: ServerTableProps) {
  const { data: servers = [], isLoading, isError, refetch } = useServersAdmin();
  const { mutate: deleteServer, isPending: deletePending } = useDeleteServer();
  const { success, error } = useToast();

  const [deleteTarget, setDeleteTarget] = useState<ServerAdminResponse | null>(
    null,
  );
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const filteredServers = servers.filter((server) =>
    [
      server.label,
      server.city,
      server.country,
      server.ip,
      server.domain,
      server.protocol,
    ].some((value) => value?.toLowerCase().includes(query)),
  );

  function handleDeleteConfirm() {
    if (!deleteTarget) return;
    deleteServer(deleteTarget.id, {
      onSuccess: () => {
        success("Сервер удалён", deleteTarget.label || deleteTarget.city);
        setDeleteTarget(null);
      },
      onError: (e) => {
        error("Ошибка удаления сервера", e.message);
        setDeleteTarget(null);
      },
    });
  }

  function renderBody() {
    if (isLoading) {
      return Array.from({ length: 3 }).map((_, i) => (
        <tr className={s.skeletonRow} key={i} aria-hidden="true">
          <td />
        </tr>
      ));
    }
    if (filteredServers.length === 0) {
      return <EmptyState filtered={Boolean(query)} />;
    }
    return filteredServers.map((server) => (
      <ServerRow
        key={server.id}
        server={server}
        onEdit={onEdit}
        onDelete={setDeleteTarget}
      />
    ));
  }

  if (isError && !servers.length) {
    return (
      <div className={list.error} role="alert">
        Не удалось загрузить серверы
        <button className={list.retry} onClick={() => void refetch()}>
          Повторить
        </button>
      </div>
    );
  }

  return (
    <div className={s.root}>
      <div className={list.toolbar}>
        <ListSearch
          label="Поиск серверов"
          value={search}
          onChange={setSearch}
        />
        <span role="status" className={list.counter}>
          {query
            ? `${filteredServers.length} из ${servers.length}`
            : `Всего: ${servers.length}`}
        </span>
      </div>
      <div className={s.tableWrap}>
        <table className={s.table}>
          <ContentTransition
            as="tbody"
            changeKey={isLoading ? "loading" : JSON.stringify(filteredServers.map((server) => server.id))}
          >
            {renderBody()}
          </ContentTransition>
        </table>
      </div>

      {/* Диалог подтверждения удаления */}
      <ConfirmDialog
        scrollDescription
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        title="Удалить сервер?"
        description={
          deleteTarget
            ? `Сервер «${deleteTarget.label || deleteTarget.city} (${deleteTarget.ip})» будет удалён безвозвратно.`
            : undefined
        }
        confirmLabel="Удалить"
        variant="destructive"
        loading={deletePending}
      />
    </div>
  );
}
