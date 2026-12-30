import { useVisibilityPreference } from "@/hooks/useVisibilityPreference";
import { TrafficPeriodSwitch } from "@/components/traffic/TrafficChart/TrafficPeriodSwitch";
import { ToggleCard } from "@/components/ui/ToggleCard";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocation } from "wouter";
import {
  CalendarDays,
  ChartLine,
  ChevronRight,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  Sparkles,
} from "lucide-react";

import { SupportAndProject } from "@/pages/HelpPage";
import { MenuIcon } from "@/components/layout/PageMenu";
import menu from "@/components/layout/PageMenu/PageMenu.module.css";
import { PageCard } from "@/components/layout/PageCard";
import {
  getTrafficPeriod,
  saveTrafficPeriod,
  type TrafficPeriod,
} from "@/lib/trafficPeriod";
import { initServerData } from "@/app/initServerData";
import { useServerStore } from "@/stores/serverStore";
import { ModalActions } from "@/components/ui/ModalActions";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Modal } from "@/components/ui/Modal";
import { FormInput } from "@/components/ui/FormInput";

import { useChangePassword, useRegenerateHy, useMe } from "@/hooks/useUsers";
import { useToast } from "@/hooks/useToast";
import { useAuthStore } from "@/stores/authStore";
import { queryClient } from "@/app/queryClient";
import {
  changePasswordSchema,
  type ChangePasswordFormValues,
} from "@/lib/validators";
import s from "./SettingsPage.module.css";

function HysteriaSection({
  username,
  active,
  isAdmin,
}: {
  username: string;
  active: boolean;
  isAdmin: boolean;
}) {
  const [stage, setStage] = useState<"closed" | "confirm" | "done">("closed");
  const { mutate: regenerate, isPending } = useRegenerateHy();
  const { error } = useToast();
  const close = () => setStage("closed");

  async function refreshLinks() {
    try {
      await initServerData(username);
      const { selectedServer, urlMap } = useServerStore.getState();
      if (selectedServer && urlMap[selectedServer.id]) return;
    } catch {
      // Повторная загрузка доступна в профиле.
    }
    error("Не удалось загрузить новые ключи", "Обновите ключи в профиле.");
  }

  function replaceKey() {
    if (isPending || !active || stage !== "confirm") return;
    regenerate(username, {
      onSuccess: () => {
        useServerStore.getState().setUrlMap({});
        setStage("done");
        if (!isAdmin) void refreshLinks();
      },
      onError: () => {
        error(
          "Не удалось перевыпустить ключи",
          "Проверьте соединение и попробуйте снова.",
        );
      },
    });
  }

  return (
    <>
      <button
        className={menu.row}
        type="button"
        aria-haspopup="dialog"
        onClick={(event) => {
          event.currentTarget.focus();
          setStage("confirm");
        }}
        disabled={isPending || !active}
      >
        <MenuIcon icon={KeyRound} />
        <span>
          Перевыпустить ключи
          {!active && <small>Доступно после активации</small>}
        </span>
        <ChevronRight size={18} aria-hidden />
      </button>
      <ConfirmDialog
        open={stage === "confirm"}
        onClose={close}
        onConfirm={replaceKey}
        loading={isPending}
        title="Перевыпустить ключи?"
        description="Старые ключи сразу перестанут работать. Добавьте новые ключи на каждом устройстве. Пароль для входа не изменится."
        confirmLabel="Перевыпустить"
      />
      <Modal
        open={stage === "done"}
        size="sm"
        onClose={close}
        title="Готово"
        description="Старые ключи больше не действуют. Замените их на новые."
        footer={<ModalActions label="Закрыть" onConfirm={close} />}
      />
    </>
  );
}

function AccountPasswordSection({
  username,
  isAdmin,
}: {
  username: string;
  isAdmin: boolean;
}) {
  const { mutate: changePassword, isPending } = useChangePassword();
  const { success, error: showError } = useToast();

  const clearAuth = useAuthStore((state) => state.clearAuth);
  const [, navigate] = useLocation();

  const [visible, setVisible] = useState(false);
  const visibilityLabel = visible ? "Скрыть все пароли" : "Показать все пароли";
  const VisibilityIcon = visible ? EyeOff : Eye;
  const passwordProps = {
    type: visible ? "text" : "password",
    rightSlot: null,
    readOnly: isPending,
    autoCapitalize: "none",
    autoCorrect: "off",
    spellCheck: false,
  };
  const [editing, setEditing] = useState(false);
  const {
    register,
    setError,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema) as any,
    defaultValues: { apply_hy: false },
  });

  function closeEditor() {
    setVisible(false);
    setEditing(false);
    reset();
  }
  const onSubmit = (values: ChangePasswordFormValues) => {
    if (!isAdmin && !values.password) {
      setError(
        "password",
        { message: "Введите текущий пароль" },
        { shouldFocus: true },
      );
      return;
    }
    if (isPending) return;
    changePassword(
      {
        username,
        data: {
          ...(!isAdmin && { password: values.password }),
          new_password: values.new_password,
          apply_hy: false,
        },
      },
      {
        onSuccess: () => {
          success("Пароль изменён", "Войдите заново");
          reset();
          clearAuth();
          queryClient.clear();
          navigate("/login");
        },
        onError: (err) => {
          if (!isAdmin && err.message === "Current password is incorrect") {
            setError(
              "password",
              { message: "Неверный текущий пароль" },
              { shouldFocus: true },
            );
            return;
          }
          showError(
            "Не удалось сменить пароль",
            "Проверьте соединение и попробуйте снова.",
          );
        },
      },
    );
  };

  return (
    <>
      <button
        className={menu.row}
        type="button"
        aria-haspopup="dialog"
        onClick={(event) => {
          event.currentTarget.focus();
          setEditing(true);
        }}
      >
        <MenuIcon icon={LockKeyhole} />
        <span>Сменить пароль</span>
        <ChevronRight size={18} />
      </button>
      <Modal
        size="sm"
        open={editing}
        onClose={closeEditor}
        footer={
          <ModalActions
            label="Сменить пароль"
            formId="change-password"
            onCancel={closeEditor}
            loading={isPending}
          >
            <button
              type="button"
              className={s.visibilityButton}
              aria-label={visibilityLabel}
              title={visibilityLabel}
              disabled={isPending}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => setVisible((value) => !value)}
            >
              <VisibilityIcon size={20} aria-hidden />
            </button>
          </ModalActions>
        }
        loading={isPending}
        title="Смена пароля"
        description="После смены пароля войдите заново на всех устройствах. Ключи останутся прежними."
      >
        <form
          id="change-password"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className={s.accountForm}
        >
          {!isAdmin && (
            <FormInput
              aria-label="Текущий пароль"
              placeholder="Текущий пароль"
              {...passwordProps}
              autoComplete="current-password"
              error={errors.password?.message}
              {...register("password")}
            />
          )}

          <FormInput
            aria-label="Новый пароль"
            placeholder="Новый пароль"
            {...passwordProps}
            autoComplete="new-password"
            error={errors.new_password?.message}
            {...register("new_password")}
          />

          <FormInput
            aria-label="Повторите новый пароль"
            placeholder="Повторите новый пароль"
            {...passwordProps}
            autoComplete="new-password"
            error={errors.confirm_password?.message}
            {...register("confirm_password")}
          />
        </form>
      </Modal>
    </>
  );
}

function TrafficPeriodPicker() {
  const [period, setPeriod] = useState(getTrafficPeriod);
  const toast = useToast();

  function select(days: TrafficPeriod) {
    if (days === period) return;
    try {
      saveTrafficPeriod(days);
      setPeriod(days);
    } catch {
      toast.error(
        "Не удалось сохранить период",
        "Хранилище браузера недоступно",
      );
    }
  }

  return <TrafficPeriodSwitch value={period} onChange={select} labelledBy="chart-period" />;
}

function InterfaceSettings({ isAdmin }: { isAdmin: boolean }) {
  const [garland, setGarland] = useVisibilityPreference("garland");
  const [chart, setChart] = useVisibilityPreference("trafficChart");
  return (
    <section className={menu.section}>
      <h2>Интерфейс</h2>
      <div className={s.switches}>
        <ToggleCard
          icon={<MenuIcon icon={Sparkles} />}
          label="Гирлянда"
          description="Над карточками страниц"
          checked={garland}
          onChange={setGarland}
        />
        {!isAdmin && (
          <ToggleCard
            icon={<MenuIcon icon={ChartLine} />}
            label="График трафика"
            description="В профиле"
            checked={chart}
            onChange={setChart}
          />
        )}
      </div>
      {!isAdmin && (
        <div className={s.periodReveal} inert={!chart}>
          <div className={s.periodClip}>
            <div className={s.periodCard}>
              <MenuIcon icon={CalendarDays} />
              <p className={s.periodTitle} id="chart-period">
                Период по умолчанию, дней
              </p>
              <TrafficPeriodPicker />
            </div>
          </div>
        </div>
      )}
      <p className={s.hint}>Настройки сохраняются на этом устройстве.</p>
    </section>
  );
}

export function SettingsPage() {
  const cached = useAuthStore((state) => state.user);
  const { data } = useMe();
  const user = data ?? cached;
  if (!user) return null;
  const isAdmin = user.role === "admin";

  return (
    <PageCard>
      <section className={menu.section}>
        <h2>Безопасность</h2>
        <AccountPasswordSection username={user.username} isAdmin={isAdmin} />
        <HysteriaSection
          username={user.username}
          active={user.active}
          isAdmin={isAdmin}
        />
      </section>
      <InterfaceSettings isAdmin={isAdmin} />
      {isAdmin && <SupportAndProject />}
    </PageCard>
  );
}
