import { pickAvatar } from "@/components/users/Avatars";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Reveal } from "@/components/ui/Reveal";
import { useAuthStore } from "@/stores/authStore";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronRight, Shield, KeyRound } from "lucide-react";
import { MenuIcon } from "@/components/layout/PageMenu";
import menu from "@/components/layout/PageMenu/PageMenu.module.css";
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
      <div className={s.actions}>
        {!ownAccount && (
          <button
            type="button"
            className={menu.row}
            disabled={rolePending || isDirty}
            onClick={() => setConfirmRole(true)}
          >
            <MenuIcon icon={Shield} />
            <span>
              {isAdmin
                ? "Снять права администратора"
                : "Назначить администратором"}
              {isDirty && <small>Сначала сохраните изменения</small>}
            </span>
            <ChevronRight size={18} aria-hidden />
          </button>
        )}
        <button
          type="button"
          className={menu.row}
          disabled={regenPending}
          onClick={() => setConfirmRegen(true)}
        >
          <MenuIcon icon={KeyRound} />
          <span>
            Обновить пароль Hysteria
            <small>
              Старые ключи перестанут работать. Пароль аккаунта не изменится.
            </small>
          </span>
          <ChevronRight size={18} aria-hidden />
        </button>
        <Reveal open={!!newHyPass}>
          {newHyPass && (
            <>
              <div className={s.accessNewPassWrap}>
                <code className={s.accessNewPassCode}>{newHyPass}</code>
                <CopyButton text={newHyPass} />
              </div>
              <p className={s.accessNewPassHint}>
                Скопируйте пароль до перехода на другую вкладку.
              </p>
            </>
          )}
        </Reveal>
      </div>
      {(!isAdmin || ownAccount) && (
        <FormInput
          className={s.password}
          label="Новый пароль аккаунта"
          type="password"
          placeholder="Минимум 8 символов"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register("password")}
        />
      )}

      <ConfirmDialog
        scrollDescription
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
        scrollDescription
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
    <div className={s.actions}>
      <button
        type="button"
        className={menu.row}
        onClick={() => setConfirmReset(true)}
        disabled={isPending}
      >
        <span>
          Сбросить счётчик трафика
          <small>Счётчик обнулится. История на графике сохранится.</small>
        </span>
        <ChevronRight size={18} aria-hidden />
      </button>

      <ConfirmDialog
        scrollDescription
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
  const Avatar = pickAvatar(user.username);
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

  const accessTabs = [
    ["access", "Доступ"],
    ["traffic", "Трафик"],
  ] as const;
  const tabs = admin
    ? accessTabs
    : ([["main", "Основное"], ["statuses", "Статусы"], ...accessTabs] as const);

  return (
    <Modal
      loading={isPending}
      open
      onClose={onClose}
      title="Редактировать пользователя"
      editor={{
        section: tab,
        navigation: (
          <>
            <SegmentedControl
              label="Разделы профиля"
              value={tab}
              options={tabs}
              onChange={setTab}
            />
            <div className={s.summary}>
              <div className={s.identity}>
                <div aria-hidden>
                  <Avatar />
                </div>
                <div className={s.summaryInfo}>
                  <p className={s.summaryName}>{user.username}</p>
                  <p className={s.summaryRole}>
                    {user.role === "admin" ? "Администратор" : "Пользователь"}
                  </p>
                </div>
              </div>
              <div className={s.summaryTraffic}>
                <span className={s.summaryTrafficText}>
                  {usedGb.toFixed(2)} / {DEFAULT_TRAFFIC_LIMIT_GB} ГБ
                </span>
                <ProgressBar value={trafficPct} variant="traffic" />
              </div>
            </div>
          </>
        ),
        action: isDirty ? (
          <ModalActions
            formId="user-edit-form"
            label="Сохранить"
            loading={isPending}
          />
        ) : null,
      }}
    >
      <FormProvider {...form}>
        <form
          id="user-edit-form"
          onSubmit={handleSubmit(onSubmit, (invalid) =>
            setTab(invalid.password ? "access" : "main"),
          )}
          noValidate
        >
          <div className={s.mainForm}>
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
            {tab === "traffic" && <TrafficTab user={user} />}
          </div>
        </form>
      </FormProvider>
    </Modal>
  );
}
