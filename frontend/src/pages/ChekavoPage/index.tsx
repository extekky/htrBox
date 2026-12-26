import { PageCard } from "@/components/layout/PageCard";
import { Guide } from "@/components/connection/Guide";
import s from "./ChekavoPage.module.css";
export function ChekavoPage() {
  return (
    <PageCard title="ЧеКаво">
      <div className={s.guide}>
        <Guide />
      </div>
    </PageCard>
  );
}
