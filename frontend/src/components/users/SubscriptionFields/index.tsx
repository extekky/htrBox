import { Reveal } from "@/components/ui/Reveal";
import { ContentTransition } from "@/components/ui/ContentTransition";
import { useFormContext } from "react-hook-form";
import { CalendarDays } from "lucide-react";
import { useId } from "react";
import { ToggleCard } from "@/components/ui/ToggleCard";
import {
  formatDateTime,
  fromInputDatetimeLocal,
  toInputDatetimeLocal,
} from "@/lib/formatters";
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
  const expiryId = useId();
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
        <Reveal open={!allowed}>
          <p className={s.hint}>
            Пока доступ заблокирован, пользователь не сможет подключиться к VPN
            даже с активной подпиской.
          </p>
        </Reveal>
      </div>
      <div>
        <label className={s.expiry} htmlFor={expiryId}>
          <span className={s.expiryLabel}>
            Окончание подписки <span className={s.zone}>МСК</span>
          </span>
          <span className={s.dateControl}>
            <input
              id={expiryId}
              type="datetime-local"
              aria-invalid={!!errors.expires_at}
              aria-describedby={
                errors.expires_at ? expiryId + "-error" : undefined
              }
              {...register("expires_at")}
            />
            <span aria-hidden className={s.dateValue}>
              {expiry ? formatDateTime(expiry) : "Выбрать дату и время"}
              <CalendarDays size={20} />
            </span>
          </span>
        </label>
        {errors.expires_at && (
          <p className={s.error} id={expiryId + "-error"}>
            {errors.expires_at.message}
          </p>
        )}
      </div>
      <ContentTransition
        className={s.period}
        changeKey={future ? (active ? "extend" : "enable") : "start"}
      >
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
      </ContentTransition>
    </div>
  );
}
