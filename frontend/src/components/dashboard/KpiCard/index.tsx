import { cn } from "@/lib/cn";
import s from "./KpiCard.module.css";
import { Card } from "@/components/ui/Card";

// -------------------------------------------------------------
// Интерфейсы
// -------------------------------------------------------------

interface KpiProps {
  label: string;
  value: number | string;
  sub?: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  accent?: "blue" | "green" | "red" | "amber" | "purple" | "default";
}

// -------------------------------------------------------------
// Компонент карточки KPI
// -------------------------------------------------------------

/**
 * Отображает ключевой показатель эффективности (KPI) с иконкой и опциональной подписью.
 * Поддерживает различные цветовые акценты через пропс accent.
 */
export function KpiCard({
  label,
  value,
  sub,
  icon: Icon,
  accent = "default",
}: KpiProps) {
  return (
    <Card className={cn(s.root, s[accent])}>
      <div className={s.header}>
        <span className={s.label}>{label}</span>
        <div className={s.iconWrap}>
          <Icon size={15} />
        </div>
      </div>

      <div className={s.data}>
        <p className={s.value}>{value}</p>
        {/* Дополнительная информация под основным значением */}
        {sub && <p className={s.sub}>{sub}</p>}
      </div>
    </Card>
  );
}
