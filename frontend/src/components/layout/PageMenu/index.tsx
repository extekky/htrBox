import { useId, useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  type LucideIcon,
} from "lucide-react";
import { Link } from "wouter";
import s from "./PageMenu.module.css";

export function MenuIcon({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span className={s.icon} aria-hidden>
      <Icon size={20} />
    </span>
  );
}

export function MenuLink({
  href,
  icon: Icon,
  label,
  hint,
  state,
}: {
  href: string;
  icon: LucideIcon;
  label: string;
  hint?: string;
  state?: { registration: boolean };
}) {
  const internal = href.startsWith("/");
  const Arrow = internal ? ChevronRight : ArrowUpRight;
  const content = (
    <>
      <MenuIcon icon={Icon} />
      <span>
        {label}
        {hint && <small>{hint}</small>}
      </span>
      <Arrow size={18} aria-hidden />
    </>
  );
  if (internal)
    return (
      <Link className={s.row} href={href} state={state}>
        {content}
      </Link>
    );
  return (
    <a
      className={s.row}
      href={href}
      target={href.startsWith("https:") ? "_blank" : undefined}
      rel="noopener noreferrer"
    >
      {content}
    </a>
  );
}

export function Question({
  icon: Icon,
  title,
  children,
}: {
  icon: LucideIcon;
  title: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className={s.question}>
      <button
        type="button"
        className={s.row}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((value) => !value)}
      >
        <MenuIcon icon={Icon} />
        {title}
        <ChevronDown className={s.chevron} size={18} aria-hidden />
      </button>
      <div id={id} className={s.reveal} inert={!open}>
        <div className={s.clip}>
          <div className={s.answer}>{children}</div>
        </div>
      </div>
    </div>
  );
}
