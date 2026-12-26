import { useEffect, type FormEventHandler } from "react";
import { useFormContext } from "react-hook-form";
import { FormInput } from "@/components/ui/FormInput";
import { ToggleCard } from "@/components/ui/ToggleCard";
import { cn } from "@/lib/cn";
import type {
  CreateServerFormValues,
  UpdateServerFormValues,
} from "@/lib/validators";
import s from "./ServerForm.module.css";

interface ServerFormProps {
  id: string;
  editing: boolean;
  onSubmit: FormEventHandler<HTMLFormElement>;
}

export function ServerForm({ id, editing, onSubmit }: ServerFormProps) {
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<CreateServerFormValues | UpdateServerFormValues>();
  const active = watch("active");
  const ip = watch("ip");
  const domain = watch("domain");
  const port = watch("port");
  const hysteriaUrl = watch("hysteria_url");

  const tlsEnabled = hysteriaUrl?.startsWith("https://") ?? false;

  // Автоматическое построение hysteria_url при изменении ip, домена, порта или TLS-переключателя
  useEffect(() => {
    const host = domain?.trim() || ip?.trim() || "";
    const scheme = tlsEnabled ? "https" : "http";
    if (host && port) {
      setValue("hysteria_url", `${scheme}://${host}:${port}`);
    }
  }, [ip, domain, port, tlsEnabled, setValue]);

  function toggleTls() {
    const current = watch("hysteria_url") ?? "";
    if (current.startsWith("https://")) {
      setValue("hysteria_url", current.replace(/^https:\/\//, "http://"));
    } else {
      setValue("hysteria_url", current.replace(/^http:\/\//, "https://"));
    }
  }

  return (
    <form id={id} onSubmit={onSubmit} noValidate className={s.form}>
      {/* Страна / Город */}
      <div className={s.gridTwo}>
        <FormInput
          label="Страна"
          placeholder="Россия"
          error={errors.country?.message}
          {...register("country")}
        />
        <FormInput
          label="Город"
          placeholder="Москва"
          error={errors.city?.message}
          {...register("city")}
        />
      </div>

      {/* IP */}
      <FormInput
        label="IP-адрес"
        placeholder="1.2.3.4"
        error={errors.ip?.message}
        {...register("ip")}
      />

      {/* Домен / Порт */}
      <div className={s.gridTwo}>
        <FormInput
          label="Домен (необязательно)"
          placeholder="vpn.example.com"
          error={errors.domain?.message}
          {...register("domain")}
        />
        <FormInput
          label="Порт"
          type="number"
          placeholder="443"
          error={errors.port?.message}
          {...register("port", { valueAsNumber: true })}
        />
      </div>

      {/* Название / Протокол */}
      <div className={s.gridTwo}>
        <FormInput
          label="Название"
          placeholder="VPN"
          error={errors.label?.message}
          {...register("label")}
        />
        <FormInput
          label="Протокол"
          placeholder="hysteria2"
          error={errors.protocol?.message}
          {...register("protocol")}
        />
      </div>

      {/* Hysteria URL — формируется автоматически */}
      <div className={s.hyWrap}>
        <div className={s.hyTop}>
          <span className={s.hyLabel}>Hysteria URL (внутренний)</span>
          <button
            type="button"
            onClick={toggleTls}
            className={cn(
              s.tlsButton,
              tlsEnabled ? s.tlsButtonOn : s.tlsButtonOff,
            )}
          >
            {tlsEnabled ? "TLS ✓" : "Использовать TLS"}
          </button>
        </div>
        <FormInput
          placeholder="формируется автоматически"
          error={errors.hysteria_url?.message}
          className={s.hyInput}
          readOnly
          {...register("hysteria_url")}
        />
      </div>

      {/* Активен */}
      <ToggleCard
        label={editing ? "Активен" : "Активен сразу"}
        description={
          editing
            ? "Сервер доступен для подключений"
            : "Сервер будет доступен для подключений сразу после добавления"
        }
        checked={!!active}
        onChange={(v) => setValue("active", v)}
      />
    </form>
  );
}
