import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, KeyRound, AlertTriangle } from "lucide-react";

import { Modal } from "@/components/ui/Modal";
import { FormLabel } from "@/components/ui/FormLabel";
import { FormInput } from "@/components/ui/FormInput";
import { ModalActions } from "@/components/ui/ModalActions";
import { CopyButton } from "@/components/ui/CopyButton";
import { SubscriptionFields } from "@/components/users/SubscriptionFields";
import { UserStatusPicker } from "@/components/users/UserStatusPicker";

import { useCreateUser } from "@/hooks/useUsers";
import { useToast } from "@/hooks/useToast";
import { createUserSchema, type CreateUserFormValues } from "@/lib/validators";
import { fromInputDatetimeLocal } from "@/lib/formatters";
import type { CreateUserResponse, UserStatusKey } from "@/api/types";
import { cn } from "@/lib/cn";
import s from "./UserCreateModal.module.css";

type CreateTab = "main" | "statuses";

// -------------------------------------------------------------
// Экран успеха — показывает сгенерированный Hysteria-пароль
// -------------------------------------------------------------

function SuccessScreen({ data }: { data: CreateUserResponse }) {
  return (
    <div className={s.successRoot}>
      <div className={s.successHeader}>
        <div className={s.successIconWrap}>
          <CheckCircle2 size={18} className={s.successIcon} />
        </div>
        <div>
          <p className={s.successTitle}>Пользователь создан</p>
          <p className={s.successSubtitle}>{data.username}</p>
        </div>
      </div>

      <div className={s.successBlock}>
        <div className={s.successLabelRow}>
          <KeyRound size={13} className={s.successLabelIcon} />
          <FormLabel>Hysteria-пароль</FormLabel>
        </div>

        <div className={s.successCodeWrap}>
          <code className={s.successCode}>{data.hyPassword}</code>
          <CopyButton text={data.hyPassword} />
        </div>

        <p className={s.successHint}>
          <AlertTriangle size={11} className={s.successHintIcon} />
          Сохраните пароль — он больше не будет показан.
        </p>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Форма создания пользователя
// -------------------------------------------------------------

interface UserCreateModalProps {
  onClose: () => void;
}

export function UserCreateModal({ onClose }: UserCreateModalProps) {
  const { mutate: createUser, isPending } = useCreateUser();
  const { success, error } = useToast();
  const [created, setCreated] = useState<CreateUserResponse | null>(null);
  const [tab, setTab] = useState<CreateTab>("main");

  const form = useForm<CreateUserFormValues>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      allowed: true,
      active: false,
      expires_at: null,
      statuses: [],
    },
  });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = form;
  const statuses = watch("statuses");

  function toggleStatus(status: UserStatusKey) {
    const next = statuses.includes(status)
      ? statuses.filter((item) => item !== status)
      : [...statuses, status];

    setValue("statuses", next, { shouldValidate: true });
  }

  function onSubmit(values: CreateUserFormValues) {
    const payload = {
      ...values,
      expires_at: values.expires_at
        ? fromInputDatetimeLocal(values.expires_at as string)
        : null,
    };

    createUser(payload, {
      onSuccess: (data) => {
        setCreated(data);
        success("Пользователь создан", data.username);
      },
      onError: (e) => error("Ошибка создания", e.message),
    });
  }

  const TABS: { id: CreateTab; label: string }[] = [
    { id: "main", label: "Основное" },
    { id: "statuses", label: "Статусы" },
  ];

  if (created) {
    return (
      <Modal
        open
        onClose={onClose}
        title="Пользователь создан"
        footer={<ModalActions label="Готово" onConfirm={onClose} />}
      >
        <SuccessScreen data={created} />
      </Modal>
    );
  }

  return (
    <Modal
      loading={isPending}
      open
      onClose={onClose}
      title="Новый пользователь"
      description="Hysteria url будет сгенерирован автоматически"
      footer={
        <ModalActions
          formId="user-create-form"
          label="Создать"
          onCancel={onClose}
          loading={isPending}
        />
      }
    >
      <div className={s.tabs}>
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={tab === t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              s.tabButton,
              tab === t.id ? s.tabButtonActive : s.tabButtonDefault,
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <FormProvider {...form}>
        <form
          id="user-create-form"
          onSubmit={handleSubmit(onSubmit, () => setTab("main"))}
          noValidate
          className={s.form}
        >
          {tab === "main" && (
            <>
              {/* Имя пользователя */}
              <FormInput
                label="Имя пользователя"
                placeholder="username"
                autoComplete="off"
                error={errors.username?.message}
                {...register("username")}
              />

              {/* Пароль — глазик добавляется автоматически */}
              <FormInput
                label="Пароль"
                type="password"
                placeholder="••••••••"
                autoComplete="new-password"
                error={errors.password?.message}
                {...register("password")}
              />

              <div className={s.divider} />

              <SubscriptionFields />
            </>
          )}

          {tab === "statuses" && (
            <UserStatusPicker statuses={statuses} onToggle={toggleStatus} />
          )}
        </form>
      </FormProvider>
    </Modal>
  );
}
