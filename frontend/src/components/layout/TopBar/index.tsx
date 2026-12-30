import { useEffect, useState } from "react";
import { Link } from "wouter";
import { useHistoryState } from "wouter/use-browser-location";
import { LEGAL_DOCUMENTS } from "@/lib/constants";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useIsFetching } from "@tanstack/react-query";
import { ArrowLeft, LogOut, RefreshCw } from "lucide-react";
import { useAuthStore } from "@/stores/authStore";
import { useLogout } from "@/hooks/useAuth";
import { TabHighlight } from "@/components/ui/TabHighlight";
import { useTabHighlight } from "@/hooks/useTabHighlight";
import s from "./TopBar.module.css";

const profile = { href: "/profile", label: "Профиль" };
const settings = { href: "/settings", label: "Настройки" };
const adminTabs = [
  { href: "/admin", label: "Обзор" },
  { href: "/users", label: "Люди" },
  { href: "/servers", label: "Серверы" },
  settings,
];
const readOnlyTabs = [
  profile,
  { href: "/help", label: "Помощь" },
];
const userTabs = [...readOnlyTabs, settings];

interface Tab {
  href: string;
  label: string;
}

function Tabs({
  tabs,
  active,
  ariaLabel,
  state,
}: {
  tabs: readonly Tab[];
  active: string;
  ariaLabel: string;
  state?: { registration: boolean };
}) {
  const nav = useTabHighlight<HTMLElement>(active);
  return (
    <div className={s.tabs}>
      <nav ref={nav} className={s.nav} aria-label={ariaLabel}>
        {tabs.map((item) => (
          <Link
            className={s.item}
            key={item.href}
            href={item.href}
            state={state}
            aria-current={active === item.href ? "page" : undefined}
          >
            {item.label}
          </Link>
        ))}
        <TabHighlight>
          {tabs.map((item) => (
            <span className={s.item} key={item.href}>
              {item.label}
            </span>
          ))}
        </TabHighlight>
      </nav>
    </div>
  );
}

type ParentTab = "/settings" | "/help" | null;

export function DocumentBar({
  location,
  parentTab,
}: {
  location: string;
  parentTab: ParentTab;
}) {
  const registration = useHistoryState<{ registration?: boolean }>()?.registration === true;
  const form = registration ? "/register" : "/login";
  const formLabel = registration ? "Назад к регистрации" : "Назад ко входу";
  return (
    <header className={s.bar}>
      <div className={s.group} data-documents="true">
        <Link
          href={parentTab ?? form}
          replace
          className={s.back}
          aria-label={parentTab ? backLabels[parentTab] : formLabel}
        >
          <ArrowLeft aria-hidden size="var(--icon-size-action)" />
        </Link>
        <Tabs
          tabs={LEGAL_DOCUMENTS}
          active={location}
          ariaLabel="Документы"
          state={{ registration }}
        />
      </div>
    </header>
  );
}

const backLabels = {
  "/settings": "Назад в настройки",
  "/help": "Назад в раздел помощи",
};

export function TopBar({
  location,
  admin,
  parentTab,
}: {
  location: string;
  admin: boolean;
  parentTab: ParentTab;
}) {
  const blocked = useAuthStore((state) => state.user?.allowed === false);
  const tabs = blocked ? readOnlyTabs : admin ? adminTabs : userTabs;
  const showLogout = location === (blocked ? profile.href : settings.href);
  const fetching = useIsFetching({ type: "active" });
  const loading = admin && location === "/admin" && fetching > 0;
  const active = parentTab ?? location;
  const { mutate: logout, isPending } = useLogout();
  const [confirming, setConfirming] = useState(false);
  useEffect(() => {
    if (!showLogout) setConfirming(false);
  }, [showLogout]);
  return (
    <header className={s.bar}>
      <div
        className={s.group}
        data-admin={admin}
        data-right={showLogout || loading}
        data-back={!!parentTab}
      >
        <Link
          href={parentTab ?? (blocked ? profile.href : settings.href)}
          replace
          className={s.back}
          inert={!parentTab}
          aria-label={parentTab ? backLabels[parentTab] : undefined}
        >
          <ArrowLeft aria-hidden size="var(--icon-size-action)" />
        </Link>
        <Tabs tabs={tabs} active={active} ariaLabel="Основная навигация" />
        <span
          className={s.loading}
          role="status"
          aria-label="Обновление данных"
          inert={!loading}
        >
          <RefreshCw aria-hidden size="var(--icon-size-action)" className={s.spin} />
        </span>
        <button
          className={s.logout}
          inert={!showLogout}
          disabled={isPending}
          onClick={() => setConfirming(true)}
          aria-haspopup="dialog"
          aria-label="Выйти из аккаунта"
        >
          <LogOut aria-hidden size="var(--icon-size-action)" />
        </button>
      </div>
      <ConfirmDialog
        open={showLogout && confirming}
        title="Выйти из аккаунта?"
        confirmLabel="Выйти"
        onClose={() => setConfirming(false)}
        onConfirm={() => logout()}
        loading={isPending}
        variant="destructive"
      />
    </header>
  );
}
