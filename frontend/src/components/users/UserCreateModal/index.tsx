import { SegmentedControl } from "@/components/ui/SegmentedControl";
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
          <p className={s.successTitle}>{data.username}</p>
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

  if (created) {
    return (
      <Modal
        open
        onClose={onClose}
        key="created"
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
      description={
        tab === "main"
          ? "После создания аккаунта скопируйте пароль Hysteria."
          : undefined
      }
      editor={{
        section: tab,
        navigation: (
          <SegmentedControl<CreateTab>
            label="Разделы профиля"
            value={tab}
            options={[
              ["main", "Основное"],
              ["statuses", "Статусы"],
            ]}
            onChange={setTab}
          />
        ),
        action: (
          <ModalActions
            formId="user-create-form"
            label="Создать"
            loading={isPending}
          />
        ),
      }}
    >
      <FormProvider {...form}>
        <form
          id="user-create-form"
          onSubmit={handleSubmit(onSubmit, () => setTab("main"))}
          noValidate
        >
          <div className={s.form}>
            {tab === "main" && (
              <>
                {/* Имя пользователя */}
                <FormInput
                  label="Имя пользователя"
                  placeholder="Логин для входа"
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
          </div>
        </form>
      </FormProvider>
    </Modal>
  );
}
