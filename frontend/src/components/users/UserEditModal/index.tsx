import { useAuthStore } from "@/stores/authStore";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  RefreshCw,
  Shield,
  ShieldOff,
  KeyRound,
  Loader2,
  AlertTriangle,
  RotateCcw,
} from "lucide-react";

import { Modal } from "@/components/ui/Modal";
import type { UseFormRegister, FieldErrors } from "react-hook-form";
import { FormInput } from "@/components/ui/FormInput";
import { CopyButton } from "@/components/ui/CopyButton";
import { ModalActions } from "@/components/ui/ModalActions";
import { SubscriptionFields } from "@/components/users/SubscriptionFields";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { UserStatusPicker } from "@/components/users/UserStatusPicker";

import {
  useUpdateUser,
  useSetRole,
  useRegenerateHy,
  useResetTraffic,
} from "@/hooks/useUsers";
import { useToast } from "@/hooks/useToast";
import { updateUserSchema, type UpdateUserFormValues } from "@/lib/validators";
import {
  fromInputDatetimeLocal,
  toInputDatetimeLocal,
  toGB,
} from "@/lib/formatters";
import { DEFAULT_TRAFFIC_LIMIT_GB } from "@/lib/constants";
import { cn } from "@/lib/cn";
import type {
  UpdateUserRequest,
  UserResponse,
  UserStatusKey,
} from "@/api/types";
import s from "./UserEditModal.module.css";

type Tab = "main" | "statuses" | "access" | "traffic";

// -------------------------------------------------------------
// Вкладка «Доступ» — роль и Hysteria-пароль
// -------------------------------------------------------------

function AccessTab({
  user,
  register,
  errors,
  isDirty,
}: {
  isDirty: boolean;
  user: UserResponse;
  register: UseFormRegister<UpdateUserFormValues>;
  errors: FieldErrors<UpdateUserFormValues>;
}) {
  const { mutate: setRole, isPending: rolePending } = useSetRole();
  const { mutate: regenerateHy, isPending: regenPending } = useRegenerateHy();
  const { success, error } = useToast();

  const [confirmRole, setConfirmRole] = useState(false);
  const [confirmRegen, setConfirmRegen] = useState(false);
  const [newHyPass, setNewHyPass] = useState<string | null>(null);

  function handleRoleToggle() {
    const newRole = user.role === "admin" ? "user" : "admin";
    setRole(
      { username: user.username, data: { role: newRole } },
      {
        onSuccess: () => {
          success(
            newRole === "admin"
              ? "Права администратора выданы"
              : "Права администратора сняты",
            user.username,
          );
          setConfirmRole(false);
        },
        onError: (e) => {
          error("Ошибка смены роли", e.message);
          setConfirmRole(false);
        },
      },
    );
  }

  function handleRegen() {
    regenerateHy(user.username, {
      onSuccess: (data) => {
        setNewHyPass(data.hyPassword);
        success("Hysteria-пароль обновлён", user.username);
        setConfirmRegen(false);
      },
      onError: (e) => {
        error("Ошибка регенерации", e.message);
        setConfirmRegen(false);
      },
    });
  }

  const isAdmin = user.role === "admin";
  const ownAccount = useAuthStore(
    (state) => state.user?.username === user.username,
  );

  return (
    <div className={s.accessRoot}>
      {/* Смена роли */}
      <div className={s.accessRoleCard}>
        <div className={s.accessRoleHead}>
          <div
            className={cn(
              s.accessRoleIconWrap,
              isAdmin ? s.accessRoleIconAdmin : s.accessRoleIconDefault,
            )}
          >
            {isAdmin ? <Shield size={15} /> : <ShieldOff size={15} />}
          </div>
          <div>
            <p className={s.accessRoleTitle}>
              <span
                className={cn(
                  isAdmin ? s.accessRoleValueAdmin : s.accessRoleValueDefault,
                )}
              >
                {user.role === "admin" ? "Администратор" : "Пользователь"}
              </span>
            </p>
            <p className={s.accessRoleHint}>
              {isAdmin ? "Полный доступ к панели" : "Без доступа к панели"}
            </p>
          </div>
        </div>
        {!ownAccount && (
          <button
            type="button"
            onClick={() => setConfirmRole(true)}
            disabled={rolePending || isDirty}
            className={s.accessRoleButton}
          >
            {rolePending ? (
              <Loader2 size={12} className={s.spinner} />
            ) : (
              <RefreshCw size={12} />
            )}
            Сменить роль
          </button>
        )}
        {!ownAccount && isDirty && (
          <p className={s.accessRoleHint}>
            Сохраните изменения перед сменой роли.
          </p>
        )}
      </div>

      {/* Регенерация Hysteria-пароля */}
      <div className={s.accessHyCard}>
        <div className={s.accessHyTop}>
          <div className={s.accessHyHead}>
            <div className={s.accessHyIconWrap}>
              <KeyRound size={15} />
            </div>
            <div>
              <p className={s.accessHyTitle}>Hysteria-пароль</p>
              <p className={s.accessHyHint}>
                После замены понадобится новый ключ подключения
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setConfirmRegen(true)}
            disabled={regenPending}
            className={s.accessHyButton}
          >
            {regenPending ? (
              <Loader2 size={12} className={s.spinner} />
            ) : (
              <RefreshCw size={12} />
            )}
            Заменить пароль
          </button>
        </div>

        {newHyPass && (
          <>
            <div className={s.accessNewPassWrap}>
              <code className={s.accessNewPassCode}>{newHyPass}</code>
              <CopyButton text={newHyPass} />
            </div>
            <p className={s.accessNewPassHint}>
              <AlertTriangle size={11} />
              Сохраните пароль — он больше не будет показан
            </p>
          </>
        )}
      </div>

      {(!isAdmin || ownAccount) && (
        <>
          <div className={s.divider} />
          <FormInput
            label="Новый пароль аккаунта"
            type="password"
            placeholder="Минимум 8 символов"
            autoComplete="new-password"
            error={errors.password?.message}
            {...register("password")}
          />
        </>
      )}

      <ConfirmDialog
        open={confirmRole}
        onClose={() => setConfirmRole(false)}
        onConfirm={handleRoleToggle}
        title={`${isAdmin ? "Снять права администратора" : "Назначить администратором"}?`}
        description={
          isAdmin
            ? `«${user.username}» потеряет доступ к панели администратора. Подписка отключится.`
            : `«${user.username}» получит полный доступ к панели администратора. Доступ к сервису включится без ограничения срока.`
        }
        confirmLabel="Сменить"
        loading={rolePending}
      />

      <ConfirmDialog
        open={confirmRegen}
        onClose={() => setConfirmRegen(false)}
        onConfirm={handleRegen}
        title="Обновить Hysteria-пароль?"
        description={`Текущая строка подключения «${user.username}» перестанет работать. Потребуется скопировать новую.`}
        confirmLabel="Обновить"
        loading={regenPending}
      />
    </div>
  );
}

// -------------------------------------------------------------
// Вкладка «Трафик» — сброс счётчика
// -------------------------------------------------------------

function TrafficTab({ user }: { user: UserResponse }) {
  const { mutate: resetTraffic, isPending } = useResetTraffic();
  const { success, error } = useToast();

  const [confirmReset, setConfirmReset] = useState(false);

  function handleReset() {
    resetTraffic(user.username, {
      onSuccess: () => {
        success("Трафик сброшен", user.username);
        setConfirmReset(false);
      },
      onError: (e) => {
        error("Ошибка сброса трафика", e.message);
        setConfirmReset(false);
      },
    });
  }

  return (
    <div className={s.trafficRoot}>
      {/* Кнопка сброса */}
      <div className={s.trafficResetCard}>
        <div className={s.trafficResetHead}>
          <div className={s.trafficResetIconWrap}>
            <RotateCcw size={15} />
          </div>
          <div>
            <p className={s.trafficResetTitle}>Сбросить счётчик</p>
            <p className={s.trafficResetHint}>
              Трафик обнулится. Данные на графике сохранятся.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          disabled={isPending}
          className={s.trafficResetButton}
        >
          {isPending ? (
            <Loader2 size={12} className={s.spinner} />
          ) : (
            <RotateCcw size={12} />
          )}
          Сбросить
        </button>
      </div>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={handleReset}
        title="Сбросить трафик?"
        description={`Счётчик трафика «${user.username}» будет обнулён. Исторические данные графика сохранятся.`}
        confirmLabel="Сбросить"
        loading={isPending}
      />
    </div>
  );
}

// -------------------------------------------------------------
// Модальное окно редактирования пользователя
// -------------------------------------------------------------

interface UserEditModalProps {
  user: UserResponse;
  onClose: () => void;
}

export function UserEditModal({ user, onClose }: UserEditModalProps) {
  const admin = user.role === "admin";
  const [tab, setTab] = useState<Tab>(admin ? "access" : "main");

  const { mutate: updateUser, isPending } = useUpdateUser();
  const { success, error } = useToast();

  const form = useForm<UpdateUserFormValues>({
    resolver: zodResolver(updateUserSchema),
    defaultValues: {
      allowed: user.allowed,
      active: user.active,
      password: "",
      expires_at: toInputDatetimeLocal(user.expires_at),
      statuses: user.statuses,
    },
  });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, dirtyFields, isDirty },
  } = form;
  const statuses = watch("statuses");

  function toggleStatus(status: UserStatusKey) {
    const next = statuses.includes(status)
      ? statuses.filter((item) => item !== status)
      : [...statuses, status];

    setValue("statuses", next, { shouldValidate: true, shouldDirty: true });
  }

  function onSubmit(values: UpdateUserFormValues) {
    const data: UpdateUserRequest = {
      ...(dirtyFields.allowed && { allowed: values.allowed }),
      ...(dirtyFields.active && { active: values.active }),
      ...(dirtyFields.expires_at && {
        expires_at: fromInputDatetimeLocal(values.expires_at ?? ""),
      }),
      ...(dirtyFields.statuses && { statuses: values.statuses }),
    };
    if (values.password) data.password = values.password;

    if (!Object.keys(data).length) return;
    updateUser(
      { username: user.username, data },
      {
        onSuccess: () => {
          success("Сохранено", user.username);
          onClose();
        },
        onError: (e) => error("Ошибка сохранения", e.message),
      },
    );
  }

  const usedGb = toGB(user.usedTraffic);
  const trafficPct = Math.min(100, (usedGb / DEFAULT_TRAFFIC_LIMIT_GB) * 100);

  const TABS: { id: Tab; label: string }[] = [
    { id: "main", label: "Основное" },
    { id: "statuses", label: "Статусы" },
    { id: "access", label: "Доступ" },
    { id: "traffic", label: "Трафик" },
  ];

  return (
    <Modal
      loading={isPending}
      open
      onClose={onClose}
      title="Редактировать пользователя"
      footer={
        isDirty ? (
          <ModalActions
            formId="user-edit-form"
            label="Сохранить"
            onCancel={onClose}
            loading={isPending}
          />
        ) : null
      }
    >
      <div className={s.root}>
        {/* Карточка пользователя с мини-баром трафика */}
        <div className={s.summary}>
          <div className={s.summaryInfo}>
            <p className={s.summaryName}>{user.username}</p>
            <p className={s.summaryRole}>
              {user.role === "admin" ? "Администратор" : "Пользователь"}
            </p>
          </div>
          <div className={s.summaryTraffic}>
            <span className={s.summaryTrafficText}>
              {usedGb.toFixed(2)} / {DEFAULT_TRAFFIC_LIMIT_GB} GB
            </span>
            <div className={s.summaryTrafficTrack}>
              <div
                className={cn(
                  s.summaryTrafficFill,
                  trafficPct > 90
                    ? s.summaryTrafficFillDanger
                    : trafficPct > 70
                      ? s.summaryTrafficFillWarning
                      : s.summaryTrafficFillPrimary,
                )}
                style={{ width: `${trafficPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Вкладки */}
        <div className={s.tabs}>
          {TABS.filter(
            (t) => !admin || t.id === "access" || t.id === "traffic",
          ).map((t) => (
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
            id="user-edit-form"
            onSubmit={handleSubmit(onSubmit, (invalid) =>
              setTab(invalid.password ? "access" : "main"),
            )}
            noValidate
            className={s.mainForm}
          >
            {tab === "main" && <SubscriptionFields />}
            {tab === "statuses" && (
              <UserStatusPicker statuses={statuses} onToggle={toggleStatus} />
            )}

            {tab === "access" && (
              <AccessTab
                isDirty={isDirty}
                user={user}
                register={register}
                errors={errors}
              />
            )}
          </form>
        </FormProvider>

        {tab === "traffic" && <TrafficTab user={user} />}
      </div>
    </Modal>
  );
}
