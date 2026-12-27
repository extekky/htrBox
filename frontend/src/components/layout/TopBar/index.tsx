import { useEffect, useState } from "react";
import { Link } from "wouter";
import { useHistoryState } from "wouter/use-browser-location";
import { LEGAL_DOCUMENTS } from "@/lib/constants";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ArrowLeft, LogOut } from "lucide-react";
import { useAuthStore } from "@/stores/authStore";
import { useLogout } from "@/hooks/useAuth";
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
  state?: { registration: boolean; fromAuth?: boolean };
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
        <span className={s.highlight} aria-hidden="true">
          <span className={s.end}>
            <span className={s.labels}>
              {tabs.map((item) => (
                <span className={s.item} key={item.href}>
                  {item.label}
                </span>
              ))}
            </span>
          </span>
        </span>
      </nav>
    </div>
  );
}

export function DocumentBar({
  location,
  fromHelp,
}: {
  location: string;
  fromHelp: boolean;
}) {
  const state = useHistoryState<{ registration?: boolean; fromAuth?: boolean }>();
  const registration = state?.registration === true;
  const fromAuth = state?.fromAuth === true;
  const form = registration ? "/register" : "/login";
  const formLabel = registration ? "Назад к регистрации" : "Назад ко входу";
  const backTo = fromHelp ? "/help" : fromAuth ? form : "/documents";
  if (location === "/documents") {
    return (
      <header className={s.bar}>
        <Link className={s.returnLink} href={form} replace>
          <ArrowLeft aria-hidden size="var(--icon-size-inline)" />
          {registration ? "К регистрации" : "Ко входу"}
        </Link>
      </header>
    );
  }
  return (
    <header className={s.bar}>
      <div className={s.group} data-documents="true">
        <Link
          href={backTo}
          state={backTo === "/documents" ? { registration } : undefined}
          replace
          className={s.back}
          aria-label={fromHelp ? backLabels["/help"] : fromAuth ? formLabel : backLabels["/documents"]}
        >
          <ArrowLeft aria-hidden size="var(--icon-size-action)" />
        </Link>
        <Tabs
          tabs={LEGAL_DOCUMENTS}
          active={location}
          ariaLabel="Документы"
          state={{ registration, fromAuth }}
        />
      </div>
    </header>
  );
}

const backLabels = {
  "/settings": "Назад в настройки",
  "/help": "Назад в раздел помощи",
  "/documents": "Назад к документам",
};

export function TopBar({
  location,
  admin,
  parentTab,
  backTo,
}: {
  location: string;
  admin: boolean;
  parentTab: "/settings" | "/help" | null;
  backTo: keyof typeof backLabels | null;
}) {
  const blocked = useAuthStore((state) => state.user?.allowed === false);
  const tabs = blocked ? readOnlyTabs : admin ? adminTabs : userTabs;
  const showLogout = location === (blocked ? profile.href : settings.href);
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
        data-settings={showLogout}
        data-back={!!parentTab}
      >
        <Link
          href={backTo ?? (blocked ? profile.href : settings.href)}
          replace
          className={s.back}
          inert={!parentTab}
          aria-label={backTo ? backLabels[backTo] : undefined}
        >
          <ArrowLeft aria-hidden size="var(--icon-size-action)" />
        </Link>
        <Tabs tabs={tabs} active={active} ariaLabel="Основная навигация" />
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
