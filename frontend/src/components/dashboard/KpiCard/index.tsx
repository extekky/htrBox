import { ContentTransition } from "@/components/ui/ContentTransition";
import { Link } from "wouter";
import { ProgressBar } from "@/components/ui/ProgressBar";
import profile from "@/pages/ProfilePage/ProfilePage.module.css";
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
    <Link href={href} className={`${profile.statCard} ${s.root}`}>
      <h2>{label}</h2>
      <ContentTransition
        className={profile.statBody}
        changeKey={`${value}:${total}`}
      >
        <div className={profile.statPrimaryRow}>
          <p className={profile.statValue}>{value ?? "—"}</p>
          {value !== null && (
            <span className={profile.statSub}>из {total}</span>
          )}
        </div>
        <div className={profile.statSecondaryRow}>
          <p className={profile.statSub}>
            {value === null ? "Нет данных" : hint}
          </p>
        </div>
      </ContentTransition>
      <ProgressBar
        value={total ? ((value ?? 0) / total) * 100 : 0}
        variant="share"
      />
    </Link>
  );
}
