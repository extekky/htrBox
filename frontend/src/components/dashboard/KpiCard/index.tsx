import { Link } from "wouter";
import { ProgressBar } from "@/components/ui/ProgressBar";
import s from "./KpiCard.module.css";

interface KpiProps {
  label: string;
  value: number | null;
  hint: string;
  total: number;
  href: string;
}

export function KpiCard({ label, value, total, href, hint }: KpiProps) {
  return (
    <Link href={href} className={s.root}>
      <span className={s.label}>{label}</span>
      <span className={s.value}>
        {value ?? "—"}
        {value !== null && <span className={s.unit}>из {total}</span>}
      </span>
      <span className={s.hint}>{value === null ? "Нет данных" : hint}</span>
      <ProgressBar
        value={total ? ((value ?? 0) / total) * 100 : 0}
        variant="share"
      />
    </Link>
  );
}
