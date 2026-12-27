import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";

import { login } from "@/api/auth";
import { useAuthStore } from "@/stores/authStore";
import { useToast } from "@/hooks/useToast";
import { useRestore } from "@/hooks/useRestore";
import { initServerData } from "@/app/initServerData";
import { USER_KEYS } from "@/hooks/useUsers";
import { ApiRequestError } from "@/api/client";
import { queryClient } from "@/app/queryClient";
import { loginSchema, type LoginFormValues } from "@/lib/validators";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { FormInput } from "@/components/ui/FormInput";
import s from "@/components/layout/AuthLayout/AuthForm.module.css";
import styles from "./LoginPage.module.css";

export function LoginPage() {
  // navigate(path) — программный переход на другую страницу
  const [, navigate] = useLocation();

  // Берём функцию setAuth из глобального хранилища Zustand.
  // Она сохраняет токен и данные пользователя после успешного входа.
  const setAuth = useAuthStore((s) => s.setAuth);
  const { error: toastError, success: toastSuccess } = useToast();

  const { restoring } = useRestore();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setFocus,
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) });

  // Обработчик отправки формы
  async function onSubmit(values: LoginFormValues) {
    try {
      // Отправляем логин/пароль на сервер, получаем токен и данные юзера
      const result = await login(values);

      // Прогреваем кэш профиля, чтобы первый экран не дёргал /users/me повторно
      queryClient.setQueryData(USER_KEYS.me, result.user);

      // Сохраняем токен и пользователя в глобальном состоянии
      setAuth(result.access_token, result.user);
      if (!result.user.allowed) {
        navigate("/profile", { replace: true });
        return;
      }
      toastSuccess("Добро пожаловать", result.user.username);

      // Предварительная выборка серверов и URL-адресов подключений перед переходом
      if (result.user.role !== "admin" && result.user.active) {
        await initServerData(result.user.username);
      }

      // Редиректим: администратора — в /admin, остальных — в /profile
      navigate(result.user.role === "admin" ? "/admin" : "/profile");
    } catch (err) {
      if (err instanceof ApiRequestError) {
        if (err.status === 401) {
          toastError("Неверные данные", "Проверьте имя пользователя и пароль");
          setFocus("password");
        } else if (err.status === 403) {
          toastError("Аккаунт заблокирован", "Обратитесь к администратору");
        } else if (err.status === 429) {
          toastError(
            "Слишком много попыток",
            "Подождите немного и попробуйте снова",
          );
        } else if (err.status === 404) {
          toastError("Эндпоинт не найден", "Проверьте URL запроса на сервере");
        } else {
          toastError("Ошибка сервера", `${err.status} — ${err.message}`);
        }
      } else {
        toastError("Нет подключения", "Не удалось связаться с сервером");
      }
    }
  }

  if (restoring) {
    return (
      <div className={styles.restoreRoot}>
        <div className={styles.restoreInner}>
          <Loader2 size={28} className={styles.restoreIcon} />
          <span className={styles.restoreText}>Восстановление сессии...</span>
        </div>
      </div>
    );
  }

  return (
    <AuthLayout loading={isSubmitting}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate // отключаем браузерную валидацию — используем Zod
        className={s.form}
      >
        {/* Поле: имя пользователя */}
        <FormInput
          aria-label="Логин"
          autoCapitalize="none"
          spellCheck={false}
          autoCorrect="off"
          autoFocus={window.matchMedia("(pointer:fine)").matches}
          autoComplete="username" // браузер может автоматически подставлять данные
          placeholder="Логин"
          error={errors.username?.message}
          {...register("username")}
        />

        {/* Поле: пароль — FormInput сам добавит кнопку-глазик */}
        <FormInput
          aria-label="Пароль"
          type="password"
          autoComplete="current-password"
          placeholder="Пароль"
          error={errors.password?.message}
          {...register("password")}
        />

        {/* Кнопка отправки */}
        <button
          type="submit"
          disabled={isSubmitting} // блокируем повторный клик во время запроса
          className={s.submitButton}
        >
          {/* Пока идёт запрос — показываем спиннер и текст "Вход..." */}
          {isSubmitting ? (
            <>
              <Loader2 size={15} className={s.submitIcon} />
              Вход...
            </>
          ) : (
            "Войти"
          )}
        </button>
      </form>
    </AuthLayout>
  );
}
