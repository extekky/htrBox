import { PageCard } from "@/components/layout/PageCard";
import s from "@/components/connection/Guide/Guide.module.css";
import { Guide } from "@/components/connection/Guide";

export function ChekavoPage() {
  return (
    <div className={s.workspace}>
      <PageCard>
        <Guide />
      </PageCard>
    </div>
  );
}
