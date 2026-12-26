/**
 * @file src/pages/SettingsPage/index.tsx
 * @description Страница настроек аккаунта.
 *
 * Разделы:
 *   - Смена пароля для входа в личный кабинет
 *   - Перегенерация пароля Hysteria2 VPN-подключения
 */

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useLocation } from "wouter";
import { ChevronRight, Eye, EyeOff } from "lucide-react";

import { PageCard } from "@/components/layout/PageCard";
import { ModalActions } from "@/components/ui/ModalActions";
import { Modal } from "@/components/ui/Modal";
import { FormInput } from "@/components/ui/FormInput";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

import { useChangePassword, useRegenerateHy } from "@/hooks/useUsers";
import { useToast } from "@/hooks/useToast";
import { useAuthStore } from "@/stores/authStore";
import { queryClient } from "@/app/queryClient";
import {
  changePasswordSchema,
  type ChangePasswordFormValues,
} from "@/lib/validators";
import s from "./SettingsPage.module.css";

// -------------------------------------------------------------
// Секция: Hysteria VPN — перегенерация пароля
// -------------------------------------------------------------

function HysteriaSection({ username }: { username: string }) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const { mutate: regenerate, isPending } = useRegenerateHy();
  const { success, error: showError } = useToast();

  const handleRegenerate = () => {
    regenerate(username, {
      onSuccess: () => {
        success(
          "Hysteria-пароль обновлён",
          "Скопируйте новую строку подключения",
        );
        setConfirmOpen(false);
      },
      onError: (err) => {
        showError("Не удалось обновить пароль", err.message);
        setConfirmOpen(false);
      },
    });
  };

  return (
    <>
      <button
        className={s.action}
        type="button"
        onClick={() => setConfirmOpen(true)}
        disabled={isPending}
      >
        Обновить ключ VPN
        <ChevronRight size={18} />
      </button>
      {/* Диалог подтверждения */}
      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleRegenerate}
        title="Обновить Hysteria-пароль?"
        description="После перегенерации текущие VPN ключи станут недействительными. Потребуется заново скопировать строку подключения в ваш клиент."
        confirmLabel="Сгенерировать"
        variant="destructive"
        loading={isPending}
      />
    </>
  );
}

// -------------------------------------------------------------
// Секция: Пароль аккаунта — смена
// -------------------------------------------------------------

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

  // Состояние видимости паролей (единая кнопка для всех полей)
  const [editing, setEditing] = useState(false);
  const [showPasswords, setShowPasswords] = useState(false);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingValues, setPendingValues] =
    useState<ChangePasswordFormValues | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema) as any,
    defaultValues: { apply_hy: false },
  });

  function closeEditor() {
    setEditing(false);
    setShowPasswords(false);
    reset();
    setPendingValues(null);
    setConfirmOpen(false);
  }
  const passwordType = showPasswords ? "text" : "password";

  // Шаг 1: валидация прошла — сохранить значения и показать диалог
  const onSubmit = (values: ChangePasswordFormValues) => {
    setPendingValues(values);
    setConfirmOpen(true);
  };

  // Шаг 2: пользователь подтвердил — отправить запрос
  const handleConfirm = () => {
    if (!pendingValues) return;

    const { confirm_password, password, ...rest } = pendingValues;

    changePassword(
      {
        username,
        data: isAdmin
          ? { new_password: rest.new_password, apply_hy: rest.apply_hy }
          : { password: password || undefined, ...rest },
      },
      {
        onSuccess: () => {
          success("Пароль изменён", "Войдите заново");
          reset();
          // Полная очистка сессии — аналогично useLogout
          clearAuth();
          queryClient.clear();
          navigate("/login");
        },
        onError: (err) => {
          showError("Ошибка изменения пароля", err.message);
          setConfirmOpen(false);
        },
      },
    );
  };

  return (
    <>
      <button
        className={s.action}
        type="button"
        onClick={() => setEditing(true)}
      >
        Сменить пароль
        <ChevronRight size={18} />
      </button>
      <Modal
        size="sm"
        open={editing}
        onClose={closeEditor}
        footer={
          <ModalActions
            formId="change-password"
            onCancel={closeEditor}
            label="Сохранить изменения"
            loading={isPending}
          />
        }
        loading={isPending}
        title="Смена пароля"
        description="После смены пароля потребуется войти заново."
      >
        <form
          id="change-password"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className={s.accountForm}
        >
          {/* Текущий пароль — только для обычных пользователей */}
          {!isAdmin && (
            <FormInput
              label="Текущий пароль"
              type={passwordType}
              autoComplete="current-password"
              // placeholder="••••••••"
              error={errors.password?.message}
              // Убираем встроенный глазик — у нас общая кнопка ниже
              rightSlot={null}
              {...register("password")}
            />
          )}

          {/* Новый пароль */}
          <FormInput
            label="Новый пароль"
            type={passwordType}
            autoComplete="new-password"
            // placeholder="Минимум 8 символов"
            error={errors.new_password?.message}
            rightSlot={null}
            {...register("new_password")}
          />

          {/* Подтверждение нового пароля */}
          <FormInput
            label="Подтверждение"
            type={passwordType}
            autoComplete="new-password"
            // placeholder="••••••••"
            error={errors.confirm_password?.message}
            rightSlot={null}
            {...register("confirm_password")}
          />

          {/* Панель действий */}
          <div className={s.actions}>
            {/* Кнопка показать/скрыть пароли — управляет всеми тремя полями */}
            <button
              type="button"
              onClick={() => setShowPasswords((v) => !v)}
              className={s.togglePasswordButton}
            >
              {showPasswords ? (
                <>
                  <EyeOff size={13} /> Скрыть пароли
                </>
              ) : (
                <>
                  <Eye size={13} /> Показать пароли
                </>
              )}
            </button>
          </div>
        </form>

        {/* Диалог подтверждения */}
        <ConfirmDialog
          open={confirmOpen}
          onClose={() => setConfirmOpen(false)}
          onConfirm={handleConfirm}
          title="Сменить пароль аккаунта?"
          description="Все активные сессии будут отозваны. После смены пароля потребуется войти заново."
          confirmLabel="Сменить пароль"
          variant="destructive"
          loading={isPending}
        />
      </Modal>
    </>
  );
}

// -------------------------------------------------------------
// Главный компонент страницы
// -------------------------------------------------------------

export function SettingsPage() {
  const user = useAuthStore((s) => s.user);

  // Пользователь не авторизован — ничего не рендерим (роутер должен редиректить)
  if (!user) return null;

  const isAdmin = user.role === "admin";

  return (
    <PageCard
      title="Профиль"
      meta={
        <>
          <span>@{user.username}</span>
          <span>{isAdmin ? "Администратор" : "Пользователь"}</span>
        </>
      }
    >
      <HysteriaSection username={user.username} />
      <AccountPasswordSection username={user.username} isAdmin={isAdmin} />
      <section className={s.help}>
        <h2>Справка</h2>
        <a href="https://t.me/stdoq" target="_blank" rel="noopener noreferrer">
          Написать в поддержку <ChevronRight size={18} />
        </a>
        <Link href="/about">
          О сервисе <ChevronRight size={18} />
        </Link>
        <Link href="/privacy">
          Политика данных <ChevronRight size={18} />
        </Link>
        <Link href="/offer">
          Оферта <ChevronRight size={18} />
        </Link>
      </section>
    </PageCard>
  );
}
