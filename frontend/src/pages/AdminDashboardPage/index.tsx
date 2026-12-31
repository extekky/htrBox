import { ContentTransition } from "@/components/ui/ContentTransition";
import { Spinner } from "@/components/ui/Spinner";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { CircleQuestionMark, Pencil, Search, X } from "lucide-react";
import { OnlineList } from "./OnlineList";
import { ActivityChart } from "./ActivityChart";

import { Reveal } from "@/components/ui/Reveal";
import { PageCard } from "@/components/layout/PageCard";
import { ServerSelector } from "@/components/servers/ServerSelector";
import { AccountStatusChip, StatusBadge } from "@/components/users/StatusBadge";
import tones from "@/styles/tones.module.css";
import { useAuthStore } from "@/stores/authStore";
import { KpiCard } from "@/components/dashboard/KpiCard";
import {
  SectionCard,
  SectionEmpty,
  SectionError,
} from "@/components/dashboard/SectionCard";
import { UserViewModal } from "@/components/users/UserViewModal";
import { UserEditModal } from "@/components/users/UserEditModal";
import { pickAvatar } from "@/components/users/Avatars";
import { useUsers } from "@/hooks/useUsers";
import { useServersAdmin } from "@/hooks/useServers";
import { useOnlineUsers } from "@/hooks/useHysteria";
import { expiresSoon } from "@/lib/formatters";
import profile from "@/pages/ProfilePage/ProfilePage.module.css";

import s from "./AdminDashboardPage.module.css";

function ExpiryHint() {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    function dismiss(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div
      ref={root}
      className={s.expiryHint}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setOpen(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setOpen(false);
      }}
    >
      <button
        type="button"
        className={s.actionButton}
        aria-label="Какие подписки здесь показаны?"
        aria-describedby={id}
        aria-expanded={open}
        onFocus={(event) => {
          if (event.currentTarget.matches(":focus-visible")) setOpen(true);
        }}
        onBlur={() => setOpen(false)}
        onClick={() => setOpen((visible) => !visible)}
      >
        <CircleQuestionMark size="var(--icon-size-action)" aria-hidden />
      </button>
      <span id={id} role="tooltip" className={s.tooltip} aria-hidden={!open}>
        Здесь показаны подписки, которые истекают в ближайшие 7 дней.
      </span>
    </div>
  );
}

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

  const searchButton = useRef<HTMLButtonElement>(null);

  const searchInput = useRef<HTMLInputElement>(null);
  const searchOpen = query !== null && online.isSuccess;
  useLayoutEffect(() => {
    if (searchOpen) searchInput.current?.focus({ preventScroll: true });
  }, [searchOpen]);

  function closeSearch() {
    setQuery(null);
    searchButton.current?.focus({ preventScroll: true });
  }

  function refresh() {
    void people.refetch();
    void hosts.refetch();
    void online.refetch();
  }

  if (people.isLoading)
    return (
      <div className={s.state}>
        <Spinner aria-label="Загружаем обзор" />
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
  const expiryRows = expiring.map((user) => (
    <div className={s.expiry} key={user.username}>
      <button
        className={s.profile}
        onClick={() => setDialog({ name: user.username, edit: false })}
      >
        <Person name={user.username} />
        <StatusBadge type="expiry" iso={user.expires_at} />
      </button>
      {user.role !== "admin" && (
        <button
          className={s.actionButton}
          title="Изменить подписку"
          aria-label={`Изменить подписку ${user.username}`}
          onClick={() => setDialog({ name: user.username, edit: true })}
        >
          <Pencil size="var(--icon-size-action)" aria-hidden />
        </button>
      )}
    </div>
  ));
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
  const Avatar = pickAvatar(username);
  return (
    <div className={s.root}>
      <PageCard>
        <div className={s.grid}>
          <div className={s.column}>
            <header className={s.identity}>
              <div aria-hidden="true">
                <Avatar />
              </div>
              <h1>{username}</h1>
              <AccountStatusChip label="Админ" color={tones.warning} />
            </header>
            {people.isError && (
              <p role="alert">Не удалось обновить пользователей</p>
            )}
            <div className={s.summary}>
              <KpiCard
                label="Люди"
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
              title="Истекают"
              count={expiring.length}
              action={<ExpiryHint />}
            >
              <ContentTransition
                changeKey={JSON.stringify(
                  expiring.map((user) => user.username),
                )}
              >
                {!expiring.length && (
                  <SectionEmpty label="В ближайшую неделю подписки не истекают" />
                )}
                <div className={s.subscriptions}>
                  {expiryRows.slice(0, 3)}
                  {expiryRows.length > 3 && (
                    <Reveal open={expanded}>{expiryRows.slice(3)}</Reveal>
                  )}
                </div>
              </ContentTransition>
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
          </div>
          <div className={s.column}>
            <section className={profile.connectionCard}>
              <h2>Серверы</h2>
              <ContentTransition
                changeKey={
                  hosts.status +
                  JSON.stringify(servers.map((server) => server.id))
                }
              >
                {hosts.isLoading ? (
                  <SectionEmpty label="Загружаем серверы…" />
                ) : hosts.isError ? (
                  <SectionError
                    label="Не удалось обновить серверы"
                    onRetry={() => void hosts.refetch()}
                  />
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
              </ContentTransition>
            </section>
            <SectionCard
              title="Онлайн сейчас"
              count={
                online.isSuccess && visible.length > 0 ? (
                  <span className={s.onlineCount}>{visible.length}</span>
                ) : undefined
              }
              action={
                online.isSuccess &&
                (connections.length > 0 || query !== null) && (
                  <button
                    type="button"
                    ref={searchButton}
                    className={s.actionButton}
                    aria-controls="connection-search"
                    aria-expanded={query !== null}
                    aria-label={
                      query === null ? "Найти подключение" : "Закрыть поиск"
                    }
                    onClick={() =>
                      query === null ? setQuery("") : closeSearch()
                    }
                  >
                    {query === null ? (
                      <Search size="var(--icon-size-action)" aria-hidden />
                    ) : (
                      <X size="var(--icon-size-action)" aria-hidden />
                    )}
                  </button>
                )
              }
            >
              <Reveal open={!!selected}>
                <button
                  className={s.filter}
                  onClick={() => setServerId(null)}
                  aria-label={`Сбросить фильтр сервера ${selected?.city ?? ""}`}
                >
                  {selected?.country} · {selected?.city} <X size={14} />
                </button>
              </Reveal>
              <Reveal id="connection-search" open={searchOpen}>
                <input
                  className={s.search}
                  type="search"
                  ref={searchInput}
                  aria-label="Имя или город"
                  placeholder="Поиск по имени или городу"
                  value={query ?? ""}
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") {
                      event.preventDefault();
                      closeSearch();
                    }
                  }}
                />
              </Reveal>
              <ContentTransition
                changeKey={
                  online.status +
                  JSON.stringify(
                    visible.map(([name, info]) => [name, info.servers]),
                  )
                }
              >
                {online.isLoading ? (
                  <SectionEmpty label="Проверяем подключения…" />
                ) : online.isError ? (
                  hosts.isSuccess &&
                  !servers.some(
                    (server) => server.active && server.hysteria_url,
                  ) ? (
                    <SectionEmpty label="Нет активных серверов с адресом управления" />
                  ) : (
                    <SectionError
                      label="Не удалось получить список подключений"
                      onRetry={() => void online.refetch()}
                    />
                  )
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
                  <OnlineList
                    key={selected?.id ?? "all"}
                    connections={visible}
                    cities={cities}
                    names={names}
                    onView={(name) => setDialog({ name, edit: false })}
                  />
                )}
              </ContentTransition>
            </SectionCard>
          </div>
          <ActivityChart
            servers={servers}
            serverId={selected?.id ?? null}
            onSelect={setServerId}
          />
        </div>
      </PageCard>
      {current &&
        (dialog?.edit ? (
          <UserEditModal
            key={current.role}
            user={current}
            onClose={() => setDialog(null)}
          />
        ) : (
          <UserViewModal user={current} onClose={() => setDialog(null)} />
        ))}
    </div>
  );
}
