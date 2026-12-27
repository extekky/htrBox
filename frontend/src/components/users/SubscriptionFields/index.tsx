import { useFormContext } from "react-hook-form";
import { FormInput } from "@/components/ui/FormInput";
import { ToggleCard } from "@/components/ui/ToggleCard";
import { fromInputDatetimeLocal, toInputDatetimeLocal } from "@/lib/formatters";
import type { UpdateUserFormValues } from "@/lib/validators";
import s from "./SubscriptionFields.module.css";

type Fields = Pick<UpdateUserFormValues, "allowed" | "active" | "expires_at">;

export function SubscriptionFields() {
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<Fields>();
  const [allowed, active, expiresAt] = watch([
    "allowed",
    "active",
    "expires_at",
  ]);
  const expiry = fromInputDatetimeLocal(expiresAt ?? "");
  const future = expiry && Date.parse(expiry) > Date.now();

  function applyPeriod() {
    const end = new Date(future && expiry ? expiry : Date.now());
    end.setUTCDate(end.getUTCDate() + 29);
    setValue("active", true, { shouldDirty: true });
    setValue("expires_at", toInputDatetimeLocal(end.toISOString()), {
      shouldDirty: true,
      shouldValidate: true,
    });
  }

  return (
    <div className={s.root}>
      <div className={s.toggles}>
        <ToggleCard
          label="Доступ к сервису"
          description={allowed ? "Разрешён" : "Заблокирован"}
          checked={allowed}
          onChange={(v) => setValue("allowed", v, { shouldDirty: true })}
        />
        <ToggleCard
          label="Подписка"
          description={active ? "Активна" : "Отключена"}
          checked={active}
          onChange={(v) => setValue("active", v, { shouldDirty: true })}
        />
      </div>
      <FormInput
        label="Конец подписки (МСК)"
        type="datetime-local"
        error={errors.expires_at?.message}
        {...register("expires_at")}
      />
      <div className={s.period}>
        {future && !active ? (
          <button
            type="button"
            className={s.action}
            onClick={() => setValue("active", true, { shouldDirty: true })}
          >
            Включить до указанной даты
          </button>
        ) : (
          <button type="button" className={s.action} onClick={applyPeriod}>
            {future ? "Продлить на 29 дней" : "Активировать на 29 дней"}
          </button>
        )}
        <p className={s.hint}>
          {future
            ? active
              ? "Срок продлится от указанной даты."
              : "Дата окончания останется прежней."
            : "Срок начнётся с текущего момента."}{" "}
          Изменения вступят в силу после сохранения.
        </p>
      </div>
    </div>
  );
}
