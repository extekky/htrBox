import { ContentTransition } from "@/components/ui/ContentTransition";
import { useVisibilityPreference } from "@/hooks/useVisibilityPreference";
import { useMemo } from "react";
import { AlertTriangle, Clock, Gift, Loader2, X } from "lucide-react";

import { Card } from "@/components/ui/Card";
import { Spinner } from "@/components/ui/Spinner";
import { ConnectionCard } from "@/components/connection/ConnectionCard";
import { TrafficChart } from "@/components/traffic/TrafficChart";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { ServerSelector } from "@/components/servers/ServerSelector";

import { pickAvatar } from "@/components/users/Avatars";
import { AccountStatusChip } from "@/components/users/StatusBadge";
import { UserStatusList } from "@/components/users/UserStatusList";
import { PageCard } from "@/components/layout/PageCard";
import { MenuIcon } from "@/components/layout/PageMenu";
import { useMe } from "@/hooks/useUsers";
import {
  useCreateSbpPayment,
  useCurrentPaymentOrder,
  usePaymentPlans,
} from "@/hooks/usePayments";
import { useToast } from "@/hooks/useToast";
import { useAuthStore } from "@/stores/authStore";
import {
  useServerStore,
  selectSelectedServer,
  selectSetSelectedServer,
} from "@/stores/serverStore";
import {
  formatDateTime,
  formatTime,
  daysUntil,
  toGB,
  getExpiryTier,
} from "@/lib/formatters";
import { DEFAULT_TRAFFIC_LIMIT_GB, SUPPORT_TELEGRAM_URL } from "@/lib/constants";
import { cn } from "@/lib/cn";
import { useLiveCountdown } from "@/hooks/useLiveCountdown";
import {
  getAccountStatus,
  getSubscriptionValue,
  getExpiryPct,
} from "@/lib/account";
import { getStatusPayload } from "@/lib/userStatuses";

import { SbpLogo } from "./SbpLogo";
import s from "./ProfilePage.module.css";

function formatRubles(amountMinor: number) {
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 0,
  }).format(amountMinor / 100);
}

// -------------------------------------------------------------
// Состояние загрузки — центрированный спиннер
// -------------------------------------------------------------

function LoadingState() {
  return (
    <>
      <div className={s.stateWrap}>
        <Spinner size="lg" />
      </div>
    </>
  );
}

// -------------------------------------------------------------
// Состояние ошибки — иконка + поясняющий текст
// -------------------------------------------------------------

function ErrorState() {
  return (
    <>
      <div className={s.stateWrap}>
        <div className={s.stateInner}>
          <div className={s.stateIconWrap}>
            <AlertTriangle size={22} className={s.stateIcon} />
          </div>
          <p className={s.stateTitle}>Не удалось загрузить профиль</p>
          <p className={s.stateHint}>
            Проверьте соединение или обновите страницу
          </p>
        </div>
      </div>
    </>
  );
}

// -------------------------------------------------------------
// Основная страница профиля
// -------------------------------------------------------------

function TrialHint({ username }: { username: string }) {
  const [visible, setVisible] = useVisibilityPreference(`trialHint.${username}`);
  if (!visible) return null;

  return (
    <section className={s.trialCard}>
      <div className={s.trialHeader}>
        <MenuIcon icon={Gift} />
        <h2>Пробный доступ на 7 дней</h2>
        <button
          type="button"
          className={s.hideTrial}
          aria-label="Скрыть подсказку о пробном доступе"
          onClick={() => setVisible(false)}
        >
          <X size="var(--icon-size-inline)" aria-hidden="true" />
        </button>
      </div>
      <p>
        Напишите нам{" "}
        <a
          href={SUPPORT_TELEGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          в Telegram
        </a>{" "}
        и укажите логин <strong>{username}</strong>. Обычно
        мы открываем доступ в течение дня.
      </p>
    </section>
  );
}

function PaymentCard() {
  const { data: paymentPlans = [] } = usePaymentPlans();
  const { data: currentPaymentOrder } = useCurrentPaymentOrder();
  const createSbpPayment = useCreateSbpPayment();
  const toast = useToast();
  const paymentPlan =
    paymentPlans.find((plan) => plan.code === "basic_monthly") ??
    paymentPlans[0] ??
    null;
  const paymentAmount = formatRubles(
    currentPaymentOrder?.amount_minor ?? paymentPlan?.amount_minor ?? 22_000,
  );
  const paymentPeriodDays =
    currentPaymentOrder?.plan.period_days ?? paymentPlan?.period_days ?? 30;
  const hasPendingPayment = Boolean(currentPaymentOrder?.payment_page_url);

  const handleSbpPayment = async () => {
    try {
      const order = hasPendingPayment
        ? currentPaymentOrder
        : await createSbpPayment.mutateAsync({
            plan_code: paymentPlan?.code ?? "basic_monthly",
          });

      if (!order?.payment_page_url) {
        toast.error("Оплата недоступна", "Платёжная ссылка не получена");
        return;
      }

      window.location.href = order.payment_page_url;
    } catch (error) {
      const rawMessage = error instanceof Error ? error.message : undefined;
      const friendlyMessage =
        (rawMessage &&
          {
            "Renewal is not available yet": `Оплатить можно не ранее чем за ${
              paymentPlan?.renewal_window_days ?? "N"
            } дней до окончания подписки`,
          }[rawMessage]) ??
        "Попробуйте ещё раз позже";

      toast.error("Не удалось создать оплату", friendlyMessage);
    }
  };

  return (
    <section className={s.paymentCard}>
      <div className={s.paymentMain}>
        <div>
          <h2>Оплата через СБП</h2>
          <p className={s.statValue}>
            {paymentAmount}{" "}
            <span className={s.statSub}>за {paymentPeriodDays} дней</span>
          </p>
        </div>
        <SbpLogo />
      </div>
      <ContentTransition changeKey={currentPaymentOrder?.order_number ?? "plan"}>
        {currentPaymentOrder && (
          <p className={s.statSub}>Счёт {currentPaymentOrder.order_number}</p>
        )}
        {!hasPendingPayment && (
          <p className={s.statSub}>
            Продление доступно за {paymentPlan?.renewal_window_days ?? 7} дней до
            конца подписки
          </p>
        )}
      </ContentTransition>
      <button
        type="button"
        className={s.paymentButton}
        onClick={handleSbpPayment}
        disabled={createSbpPayment.isPending}
      >
        {createSbpPayment.isPending && (
          <Loader2 size="var(--icon-size-inline)" className={s.paymentActionIcon} />
        )}
        {hasPendingPayment ? "Продолжить" : "Оплатить"}
      </button>
    </section>
  );
}

export function ProfilePage() {
  // -- Данные ----------------------------------------------
  const { data: me, isLoading: meLoading, isError: meError } = useMe();
  const user = useAuthStore((s) => s.user);
  const [chartEnabled] = useVisibilityPreference("trafficChart");
  const selectedServer = useServerStore(selectSelectedServer);
  const setSelectedServer = useServerStore(selectSetSelectedServer);
  const servers = useServerStore((s) => s.servers);

  // Фильтруем только активные серверы
  const activeServers = useMemo(
    () => servers.filter((s) => s.active),
    [servers],
  );

  // Предпочитаем свежие данные из API, fallback на кэш из authStore
  const profile = user && !user.allowed ? user : (me ?? user);
  const expiresAt = profile?.expires_at ?? null;

  // Живой обратный отсчёт (обновляется каждую минуту)
  const timeLeft = useLiveCountdown(expiresAt);

  // -- Состояния загрузки и ошибки -------------------------
  if (meLoading && !profile) return <LoadingState />;
  if (meError && !user) return <ErrorState />;
  if (!profile) return null;

  // -- Вычисляемые значения ---------------------------------

  const Avatar = pickAvatar(profile.username);
  const usedGb = toGB(profile.usedTraffic);
  const trafficPct = Math.min(100, (usedGb / DEFAULT_TRAFFIC_LIMIT_GB) * 100);

  const daysLeft = daysUntil(expiresAt);
  const expiryTier = getExpiryTier(expiresAt);
  const expiryPct = getExpiryPct(daysLeft);

  // Флаг — VPN-ссылка доступна только когда allowed И active
  const isActive = profile.allowed && profile.active;
  const showTrial =
    profile.role === "user" &&
    profile.allowed &&
    !profile.active &&
    profile.expires_at === null;
  const showChart = isActive && chartEnabled;

  // Бейдж статуса (цвет + лейбл) из общей утилиты
  const accountStatus = getAccountStatus(profile);
  const statusPayload = getStatusPayload(profile);
  const subscriptionValue = getSubscriptionValue(expiresAt, daysLeft, timeLeft);

  const subscriptionColor = !expiresAt
    ? s.subValueToneDefault
    : daysLeft !== null && daysLeft < 0
      ? s.subValueToneDanger
      : daysLeft === 0 && timeLeft
        ? timeLeft.hours < 1
          ? s.subValueToneDanger
          : s.subValueToneWarning
        : expiryTier === "critical" || expiryTier === "warning"
          ? s.subValueToneWarning
          : s.subValueToneDefault;

  const expiryDate = expiresAt
    ? new Date(expiresAt).toLocaleDateString("ru-RU", {
        day: "2-digit",
        month: "2-digit",
        year: "2-digit",
        timeZone: "Europe/Moscow",
      })
    : null;

  // -- Рендер ----------------------------------------------
  return (
    <>
      <div className={s.workspace}>
        <PageCard>
          <div className={s.dashboard}>
            <header className={s.identity}>
              <div aria-hidden="true">
                <Avatar />
              </div>
              <h1>{profile.username}</h1>
              <AccountStatusChip {...accountStatus} />
              <UserStatusList
                user={statusPayload}
                className={s.badges}
                interactive={profile.allowed}
              />
            </header>
            <section className={s.summary}>
              {/* Плитка трафика */}
              <Card className={s.statCard}>
                <h2>Трафик</h2>
                <ContentTransition className={s.statBody} changeKey={usedGb.toFixed(2)}>
                  <div className={s.statPrimaryRow}>
                    <p className={s.statValue}>{usedGb.toFixed(2)}</p>
                    <span className={s.statSub}>ГБ</span>
                  </div>
                  <div className={s.statSecondaryRow}>
                    <p className={s.statSub}>
                      из {DEFAULT_TRAFFIC_LIMIT_GB} ГБ
                    </p>
                  </div>
                </ContentTransition>
                <ProgressBar value={trafficPct} variant="traffic" />
              </Card>

              {/* Плитка подписки — значение зависит от expiryTier */}
              <Card className={s.statCard}>
                <h2>Подписка</h2>
                <ContentTransition className={s.statBody} changeKey={`${expiresAt}:${subscriptionValue.text}`}>
                  <div className={s.statPrimaryRow}>
                    <div className={s.subValueWrap}>
                      {/* Иконка часов — только когда меньше суток */}
                      {subscriptionValue.icon && (
                        <Clock size={14} className={subscriptionColor} />
                      )}
                      <p
                        className={cn(
                          s.subValue,
                          subscriptionValue.icon && s.countdown,
                          subscriptionColor,
                        )}
                      >
                        {subscriptionValue.text}
                      </p>
                      {/* Единица измерения «дн.» — только для дней */}
                      {subscriptionValue.unit && (
                        <span className={s.statSub}>
                          {subscriptionValue.unit}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className={s.statSecondaryRow}>
                    <p className={s.statSub}>
                      {expiresAt &&
                      (subscriptionValue.unit || subscriptionValue.icon) ? (
                        <time
                          dateTime={expiresAt}
                          title={formatDateTime(expiresAt)}
                        >
                          до {expiryDate} · {formatTime(expiresAt)}
                        </time>
                      ) : (
                        subscriptionValue.sub
                      )}
                    </p>
                  </div>
                </ContentTransition>
                <ProgressBar value={expiryPct} variant="expiry" />
              </Card>
            </section>
            {isActive && (
              <section className={s.connectionCard}>
                <h2>Подключение</h2>
                <ServerSelector
                  servers={activeServers}
                  selectedServerId={selectedServer?.id ?? null}
                  onSelect={setSelectedServer}
                />
                <ConnectionCard hasServers={activeServers.length > 0} />
              </section>
            )}
            {showTrial && <TrialHint username={profile.username} />}
            {profile.allowed && <PaymentCard />}
            {showChart && <TrafficChart vpn />}
          </div>
        </PageCard>
      </div>
    </>
  );
}
