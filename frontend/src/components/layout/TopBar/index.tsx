import { Link } from "wouter";
import {
  CircleUser,
  Server,
  Users,
  LayoutDashboard,
  BookOpen,
  CircleHelp,
  LogOut,
  Shield,
} from "lucide-react";
import { useLogout } from "@/hooks/useAuth";
import { useTabHighlight } from "@/hooks/useTabHighlight";
import s from "./TopBar.module.css";

const account = { href: "/settings", label: "Профиль", icon: CircleUser };
const adminTabs = [
  { href: "/admin", label: "Обзор", icon: LayoutDashboard },
  { href: "/users", label: "Пользователи", short: "Люди", icon: Users },
  { href: "/servers", label: "Серверы", icon: Server },
  account,
];
const userTabs = [
  { href: "/profile", label: "VPN", icon: Shield },
  { href: "/manual", label: "Правила", icon: BookOpen },
  { href: "/chekavo", label: "ЧеКаво", icon: CircleHelp },
  account,
];
export function TopBar({
  location,
  admin,
}: {
  location: string;
  admin: boolean;
}) {
  const tabs = admin ? adminTabs : userTabs;
  const profile = location === account.href;
  const nav = useTabHighlight<HTMLElement>(location);
  const { mutate: logout, isPending } = useLogout();
  function label(item: typeof account & { short?: string }) {
    const Icon = item.icon;
    return (
      <>
        <Icon aria-hidden size={18} strokeWidth={2.25} />
        {item.short ? (
          <>
            <span className={s.long}>{item.label}</span>
            <span className={s.short}>{item.short}</span>
          </>
        ) : (
          item.label
        )}
      </>
    );
  }
  return (
    <header className={s.bar}>
      <div className={s.group} data-profile={profile}>
        <div className={s.tabs}>
          <nav ref={nav} className={s.nav} aria-label="Основная навигация">
            {tabs.map((item) => (
              <Link
                className={s.item}
                key={item.href}
                href={item.href}
                aria-current={
                  location === item.href ||
                  (location === "/about" && item === account)
                    ? "page"
                    : undefined
                }
              >
                {label(item)}
              </Link>
            ))}
            <span className={s.highlight} aria-hidden="true">
              <span className={s.end}>
                <span className={s.labels}>
                  {tabs.map((item) => (
                    <span className={s.item} key={item.href}>
                      {label(item)}
                    </span>
                  ))}
                </span>
              </span>
            </span>
          </nav>
        </div>
        <button
          className={s.logout}
          inert={!profile}
          disabled={isPending}
          onClick={() => logout()}
          aria-label="Выйти из аккаунта"
        >
          <LogOut size={19} />
        </button>
      </div>
    </header>
  );
}
