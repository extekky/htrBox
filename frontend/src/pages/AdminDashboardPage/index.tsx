import { useState } from "react";
import { Link } from "wouter";
import { Users, UserRoundX, Pencil, RefreshCw, Search, X } from "lucide-react";
import { MenuLink } from "@/components/layout/PageMenu";

import { PageCard } from "@/components/layout/PageCard";
import { ServerSelector } from "@/components/servers/ServerSelector";
import { StatusBadge } from "@/components/users/StatusBadge";
import { useAuthStore } from "@/stores/authStore";
import { Spinner } from "@/components/ui/Spinner";
import { KpiCard } from "@/components/dashboard/KpiCard";
import { SectionCard, SectionEmpty } from "@/components/dashboard/SectionCard";
import { UserViewModal } from "@/components/users/UserViewModal";
import { UserEditModal } from "@/components/users/UserEditModal";
import { pickAvatar } from "@/components/users/Avatars";
import { useUsers } from "@/hooks/useUsers";
import { useServersAdmin } from "@/hooks/useServers";
import { useOnlineUsers } from "@/hooks/useHysteria";
import { expiresSoon } from "@/lib/formatters";

import s from "./AdminDashboardPage.module.css";

function Person({ name }: { name: string }) {
  const Avatar = pickAvatar(name);
  return (
    <div className={s.person}>
      <Avatar />
      <span>{name}</span>
    </div>
  );
}

export function AdminDashboardPage() {
  const username = useAuthStore((state) => state.user?.username ?? "");
  const [serverId, setServerId] = useState<string | null>(null);
  const people = useUsers();
  const hosts = useServersAdmin();
  const online = useOnlineUsers();
  const [dialog, setDialog] = useState<{ name: string; edit: boolean } | null>(
    null,
  );
  const [query, setQuery] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);

  const refreshing = people.isFetching || hosts.isFetching || online.isFetching;
  function refresh() {
    void people.refetch();
    void hosts.refetch();
    void online.refetch();
  }

  if (people.isLoading)
    return (
      <div className={s.state}>
        <Spinner size="lg" />
      </div>
    );
  if (!people.data)
    return (
      <div className={s.state} role="alert">
        Не удалось загрузить пользователей
        <button className={s.retry} onClick={refresh}>
          Повторить
        </button>
      </div>
    );

  const users = people.data;
  const servers = hosts.data ?? [];
  const expiring = users
    .filter((u) => expiresSoon(u.expires_at))
    .sort((a, b) => Date.parse(a.expires_at!) - Date.parse(b.expires_at!));
  const connections = Object.entries(online.data ?? {}).sort(([a], [b]) =>
    a.localeCompare(b, "ru"),
  );
  const names = new Set(users.map((u) => u.username));
  const cities = new Map(servers.map((server) => [server.id, server.city]));
  const counts = new Map<string, number>();
  for (const [, info] of connections) {
    for (const id of info.servers ?? [])
      counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  const search = query?.trim().toLowerCase();
  const selected = servers.find((server) => server.id === serverId);
  const byServer = selected
    ? connections.filter(([, info]) => info.servers?.includes(selected.id))
    : connections;
  const visible = byServer.filter(
    ([name, info]) =>
      !search ||
      name.toLowerCase().includes(search) ||
      info.servers?.some((id) =>
        cities.get(id)?.toLowerCase().includes(search),
      ),
  );
  const current = users.find((u) => u.username === dialog?.name);
  const activeServers = servers.filter((server) => server.active).length;
  const activeUsers = users.filter((u) => u.active && u.allowed).length;
  const blocked = users.filter((u) => !u.allowed).length;
  const compact = connections.length < 2 && expiring.length < 2;
  const updated =
    online.dataUpdatedAt &&
    new Date(online.dataUpdatedAt).toLocaleTimeString("ru-RU", {
      hour: "2-digit",
      minute: "2-digit",
    });

  const Avatar = pickAvatar(username);
  const links = (
    <section className={s.links} aria-label="Управление пользователями">
      <MenuLink
        href="/users"
        icon={Users}
        label={`Все пользователи · ${users.length}`}
      />
      <MenuLink
        href="/users?status=blocked"
        icon={UserRoundX}
        label={`Заблокированы · ${blocked}`}
      />
    </section>
  );
  return (
    <div className={s.root}>
      <PageCard>
        <div className={s.grid} data-compact={compact}>
          <div className={s.column}>
            <header className={s.identity}>
              <div aria-hidden="true">
                <Avatar />
              </div>
              <h1>{username}</h1>
              <StatusBadge type="role" role="admin" />
              <button
                type="button"
                className={s.icon}
                aria-label="Обновить данные"
                title={
                  updated
                    ? `Обновить данные · онлайн на ${updated}`
                    : "Обновить данные"
                }
                onClick={refresh}
                disabled={refreshing}
              >
                <RefreshCw
                  size={16}
                  className={refreshing ? s.spin : undefined}
                />
              </button>
            </header>
            {people.isError && (
              <p role="alert">Не удалось обновить пользователей</p>
            )}
            <div className={s.summary}>
              <KpiCard
                label="Пользователи"
                hint="с подпиской"
                value={activeUsers}
                total={users.length}
                href="/users?status=active"
              />
              <KpiCard
                label="Серверы"
                hint="включено"
                value={hosts.data ? activeServers : null}
                total={servers.length}
                href="/servers"
              />
            </div>
            <SectionCard
              title="Подписки"
              count={
                expiring.length
                  ? `Истекают в ближайшие 7 дней · ${expiring.length}`
                  : undefined
              }
              action={
                expiring.length > 0 && (
                  <Link className={s.link} href="/users?status=expiring">
                    Все
                  </Link>
                )
              }
            >
              {!expiring.length && (
                <SectionEmpty label="В ближайшую неделю подписки не истекают" />
              )}
              <div className={s.rows}>
                {(expanded ? expiring : expiring.slice(0, 3)).map((user) => (
                  <div className={s.expiry} key={user.username}>
                    <button
                      className={s.profile}
                      onClick={() =>
                        setDialog({ name: user.username, edit: false })
                      }
                    >
                      <Person name={user.username} />
                      <StatusBadge type="expiry" iso={user.expires_at} />
                    </button>
                    {user.role !== "admin" && (
                      <button
                        className={s.edit}
                        title="Изменить подписку"
                        aria-label={`Изменить подписку ${user.username}`}
                        onClick={() =>
                          setDialog({ name: user.username, edit: true })
                        }
                      >
                        <Pencil size={15} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              {expiring.length > 3 && (
                <button
                  className={s.more}
                  aria-expanded={expanded}
                  onClick={() => setExpanded(!expanded)}
                >
                  {expanded ? "Свернуть" : `Ещё ${expiring.length - 3}`}
                </button>
              )}
            </SectionCard>
            {!compact && links}
          </div>
          <div className={s.column}>
            <SectionCard
              title="Серверы"
              action={
                <Link className={s.link} href="/servers">
                  Управление
                </Link>
              }
            >
              {hosts.isLoading ? (
                <SectionEmpty label="Загружаем серверы…" />
              ) : hosts.isError ? (
                <SectionEmpty label="Не удалось обновить серверы" />
              ) : !servers.length ? (
                <SectionEmpty label="Нет серверов" />
              ) : (
                <ServerSelector
                  servers={servers}
                  selectedServerId={selected?.id ?? null}
                  onSelect={(server) =>
                    setServerId(server.id === selected?.id ? null : server.id)
                  }
                  getDetail={(server) =>
                    !server.active
                      ? "Выключен"
                      : !server.hysteria_url || !online.isSuccess
                        ? "Нет данных"
                        : `Онлайн · ${counts.get(server.id) ?? 0}`
                  }
                />
              )}
            </SectionCard>
            <SectionCard
              title="Онлайн сейчас"
              count={online.isSuccess ? visible.length : undefined}
              action={
                online.isSuccess &&
                (connections.length > 0 || query !== null) && (
                  <button
                    type="button"
                    className={s.searchButton}
                    aria-label={
                      query === null ? "Найти подключение" : "Закрыть поиск"
                    }
                    onClick={() => setQuery(query === null ? "" : null)}
                  >
                    {query === null ? <Search size={17} /> : <X size={17} />}
                  </button>
                )
              }
            >
              {selected && (
                <button
                  className={s.filter}
                  onClick={() => setServerId(null)}
                  aria-label="Сбросить фильтр сервера"
                >
                  {selected.city} <X size={14} />
                </button>
              )}
              {query !== null && online.isSuccess && (
                <input
                  className={s.search}
                  type="search"
                  autoFocus
                  aria-label="Имя или город"
                  placeholder="Имя или город"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") setQuery(null);
                  }}
                />
              )}
              {online.isLoading ? (
                <SectionEmpty label="Проверяем подключения…" />
              ) : online.isError ? (
                <SectionEmpty
                  label={
                    hosts.isSuccess &&
                    !servers.some(
                      (server) => server.active && server.hysteria_url,
                    )
                      ? "Нет активных серверов с адресом управления"
                      : "Не удалось получить список подключений"
                  }
                />
              ) : !visible.length ? (
                <SectionEmpty
                  label={
                    search
                      ? "Нет совпадений"
                      : selected
                        ? "На этом сервере нет подключений"
                        : "Сейчас никто не подключён"
                  }
                />
              ) : (
                <div className={s.rows} aria-label="Подключения" role="group">
                  {visible.map(([name, info]) => (
                    <button
                      key={name}
                      type="button"
                      className={s.connection}
                      disabled={!names.has(name)}
                      onClick={() => setDialog({ name, edit: false })}
                    >
                      <Person name={name} />
                      <span className={s.city}>
                        {info.servers
                          ?.map((id) => cities.get(id) ?? id)
                          .join(", ") || "—"}
                      </span>
                      <span className={s.total} title="Сумма по всем серверам">
                        {info.connections} соед.
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </SectionCard>
          </div>
          {compact && links}
        </div>
      </PageCard>
      {current &&
        (dialog?.edit ? (
          <UserEditModal user={current} onClose={() => setDialog(null)} />
        ) : (
          <UserViewModal user={current} onClose={() => setDialog(null)} />
        ))}
    </div>
  );
}
