import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";

import { register as registerUser } from "@/api/users";
import { login } from "@/api/auth";
import { useAuthStore } from "@/stores/authStore";
import { useToast } from "@/hooks/useToast";
import { USER_KEYS } from "@/hooks/useUsers";
import { ApiRequestError } from "@/api/client";
import { queryClient } from "@/app/queryClient";
import { registerSchema, type RegisterFormValues } from "@/lib/validators";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { FormInput } from "@/components/ui/FormInput";
import s from "@/components/layout/AuthLayout/AuthForm.module.css";

export function RegisterPage() {
  // navigate(path) — программный переход на другую страницу
  const [, navigate] = useLocation();

  // Берём функцию setAuth из глобального хранилища Zustand.
  // Она сохраняет токен и данные пользователя после успешного входа.
  const setAuth = useAuthStore((s) => s.setAuth);
  const { error: toastError, success: toastSuccess } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    mode: "onChange", // Валидация при каждом изменении для лучшего UX
  });

  // Обработчик отправки формы
  async function onSubmit(values: RegisterFormValues) {
    try {
      // 1. Регистрация нового пользователя
      await registerUser({
        username: values.username,
        password: values.password,
      });

      // 2. Автоматический вход для получения токена доступа
      const authResult = await login({
        username: values.username,
        password: values.password,
      });

      // Прогреваем кэш профиля, чтобы после авто-логина не было лишнего /users/me
      queryClient.setQueryData(USER_KEYS.me, authResult.user);

      // 3. Сохраняем токен и пользователя в глобальном состоянии
      setAuth(authResult.access_token, authResult.user);

      // 4. Редиректим: администратора — в /admin, остальных — в /profile
      navigate(authResult.user.role === "admin" ? "/admin" : "/profile");

      // 5. Уведомление о необходимости активации, если аккаунт ещё не активен
      if (authResult.user.allowed && !authResult.user.active) {
        setTimeout(() => {
          toastSuccess(
            "Аккаунт создан",
            "Для доступа к VPN требуется активация подписки",
          );
        }, 400);
      }
    } catch (err) {
      console.error("Полная ошибка при регистрации:", err);

      if (err instanceof ApiRequestError) {
        console.log(`Статус: ${err.status} | Сообщение: ${err.message}`);

        if (err.status === 409) {
          toastError(
            "Имя занято",
            "Пользователь с таким именем уже существует",
          );
        } else if (err.status === 429) {
          toastError(
            "Слишком много попыток",
            "Подождите немного и попробуйте снова",
          );
        } else {
          toastError("Ошибка сервера", `${err.status} — ${err.message}`);
        }
      } else {
        toastError("Ошибка сети", "Не удалось подключиться к серверу");
        console.error("Неизвестная ошибка:", err);
      }
    }
  }

  return (
    <AuthLayout loading={isSubmitting} registration>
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
          autoComplete="new-password"
          placeholder="Пароль"
          error={errors.password?.message}
          {...register("password")}
        />

        {/* Поле: подтверждение пароля — тоже с глазиком */}
        <FormInput
          aria-label="Повторите пароль"
          type="password"
          autoComplete="new-password"
          placeholder="Повторите пароль"
          error={errors.confirm_password?.message}
          {...register("confirm_password")}
        />

        {/* Кнопка отправки */}
        <button
          type="submit"
          disabled={isSubmitting} // блокируем повторный клик во время запроса
          className={s.submitButton}
        >
          {/* Пока идёт запрос — показываем спиннер и текст "Регистрация..." */}
          {isSubmitting ? (
            <>
              <Loader2 size={15} className={s.submitIcon} />
              Регистрация...
            </>
          ) : (
            "Создать аккаунт"
          )}
        </button>
      </form>
    </AuthLayout>
  );
}
