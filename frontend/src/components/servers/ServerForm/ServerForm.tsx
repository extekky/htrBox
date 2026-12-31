import { ContentTransition } from "@/components/ui/ContentTransition";
import { useEffect, useState, type FormEventHandler } from "react";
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
    formState: { errors, defaultValues },
  } = useFormContext<CreateServerFormValues | UpdateServerFormValues>();
  const active = watch("active");
  const ip = watch("ip");
  const domain = watch("domain");
  const port = watch("port");
  const original = defaultValues?.hysteria_url ?? "";
  const [tlsEnabled, setTlsEnabled] = useState(original.startsWith("https://"));
  const scheme = tlsEnabled ? "https" : "http";
  const host = domain?.trim() || ip?.trim();
  const generated = host && port ? `${scheme}://${host}:${port}` : "";
  const originalHost = defaultValues?.domain || defaultValues?.ip;
  const [automatic, setAutomatic] = useState(
    !editing ||
      original === `${scheme}://${originalHost}:${defaultValues?.port}`,
  );

  // Отдельный адрес управления и пустое значение сохраняем до явного выбора.
  useEffect(() => {
    setValue("hysteria_url", automatic ? generated : original);
  }, [automatic, generated, original, setValue]);

  return (
    <form id={id} onSubmit={onSubmit} noValidate className={s.form}>
      <h3 className={s.section}>Расположение</h3>
      <div className={s.fields}>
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

      <h3 className={s.section}>Подключение</h3>
      <FormInput
        label="IP-адрес"
        placeholder="1.2.3.4"
        error={errors.ip?.message}
        {...register("ip")}
      />

      {/* Домен / Порт */}
      <div className={s.fields}>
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
      <div className={s.fields}>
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
          <label htmlFor="management-url" className={s.section}>
            Управление Hysteria
          </label>
          <ContentTransition changeKey={Number(automatic)}>
            {automatic && (
              <button
                type="button"
                aria-pressed={tlsEnabled}
                onClick={() => setTlsEnabled(!tlsEnabled)}
                className={cn(
                  s.tlsButton,
                  tlsEnabled ? s.tlsButtonOn : s.tlsButtonOff,
                )}
              >
                {tlsEnabled ? "TLS ✓" : "Использовать TLS"}
              </button>
            )}
          </ContentTransition>
        </div>
        <FormInput
          id="management-url"
          placeholder={automatic ? "Укажите адрес и порт" : "Адрес не задан"}
          error={errors.hysteria_url?.message}
          className={s.hyInput}
          readOnly
          {...register("hysteria_url")}
        />
        {editing && (
          <button
            type="button"
            className={s.mode}
            onClick={() => setAutomatic(!automatic)}
          >
            {automatic
              ? "Вернуть сохранённый адрес"
              : "Собрать адрес из данных подключения"}
          </button>
        )}
      </div>

      {/* Активен */}
      <ToggleCard
        label={editing ? "Активен" : "Активен сразу"}
        description={
          active
            ? "Пользователи увидят сервер в списке подключений"
            : "Сервер будет скрыт из списка подключений"
        }
        checked={!!active}
        onChange={(v) => setValue("active", v)}
      />
    </form>
  );
}
