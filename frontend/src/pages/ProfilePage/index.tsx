import { useMemo, useState } from "react";
import { AlertTriangle, Clock, Loader2, ServerOff } from "lucide-react";

import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { Spinner } from "@/components/ui/Spinner";
import { ConnectionCard } from "@/components/connection/ConnectionCard";
import { Guide } from "@/components/connection/Guide";
import { TrafficChart } from "@/components/traffic/TrafficChart";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { ServerSelector } from "@/components/servers/ServerSelector";

import { StatusChip } from "@/components/users/StatusBadge";
import { UserStatusList } from "@/components/users/UserStatusList";
import { PageCard } from "@/components/layout/PageCard";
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
  formatDate,
  formatTime,
  daysUntil,
  toGB,
  getExpiryTier,
} from "@/lib/formatters";
import { DEFAULT_TRAFFIC_LIMIT_GB } from "@/lib/constants";
import { cn } from "@/lib/cn";
import { useLiveCountdown } from "@/hooks/useLiveCountdown";
import {
  getAccountStatus,
  getSubscriptionValue,
  getExpiryPct,
} from "@/lib/account";
import { getResolvedUserStatuses, getStatusPayload } from "@/lib/userStatuses";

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

export function ProfilePage() {
  // -- Данные ----------------------------------------------
  const { data: me, isLoading: meLoading, isError: meError } = useMe();
  const { data: paymentPlans = [] } = usePaymentPlans();
  const { data: currentPaymentOrder } = useCurrentPaymentOrder();
  const createSbpPayment = useCreateSbpPayment();
  const toast = useToast();
  const user = useAuthStore((s) => s.user);
  const selectedServer = useServerStore(selectSelectedServer);
  const setSelectedServer = useServerStore(selectSetSelectedServer);
  const servers = useServerStore((s) => s.servers);
  const [selectedStatusKey, setSelectedStatusKey] = useState<string | null>(
    null,
  );

  // Фильтруем только активные серверы
  const activeServers = useMemo(
    () => servers.filter((s) => s.active),
    [servers],
  );

  // Предпочитаем свежие данные из API, fallback на кэш из authStore
  const profile = me ?? user;
  const expiresAt = profile?.expires_at ?? null;

  // Живой обратный отсчёт (обновляется каждую минуту)
  const timeLeft = useLiveCountdown(expiresAt);

  // -- Состояния загрузки и ошибки -------------------------
  if (meLoading) return <LoadingState />;
  if (meError && !user) return <ErrorState />;
  if (!profile) return null;

  // -- Вычисляемые значения ---------------------------------

  const usedGb = toGB(profile.usedTraffic);
  const trafficPct = Math.min(100, (usedGb / DEFAULT_TRAFFIC_LIMIT_GB) * 100);

  const daysLeft = daysUntil(expiresAt);
  const expiryTier = getExpiryTier(expiresAt);
  const expiryPct = getExpiryPct(daysLeft);

  // Флаг — VPN-ссылка доступна только когда allowed И active
  const isActive = profile.allowed && profile.active;

  // Бейдж статуса (цвет + лейбл) из общей утилиты
  const accountStatus = getAccountStatus(profile);
  const statusPayload = getStatusPayload(profile);
  const userStatuses = getResolvedUserStatuses(statusPayload);
  const selectedStatus =
    userStatuses.find((status) => status.key === selectedStatusKey) ?? null;
  const paymentPlan =
    paymentPlans.find((plan) => plan.code === "basic_monthly") ??
    paymentPlans[0] ??
    null;
  const paymentAmount = paymentPlan
    ? formatRubles(paymentPlan.amount_minor)
    : "200 ₽";
  const paymentPeriodDays = paymentPlan?.period_days ?? 30;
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

  // Дата / время для компактного блока подписки в hero-карточке
  const expiryDateValue = expiresAt ? formatDate(expiresAt) : null;
  const expiryTimeValue = expiresAt ? formatTime(expiresAt) : null;

  // -- Рендер ----------------------------------------------
  return (
    <>
      <div className={s.workspace}>
        <div className={s.center}>
          <PageCard
            title={profile.username}
            meta={
              <>
                <StatusChip className={accountStatus.color}>
                  {accountStatus.label}
                </StatusChip>
                <UserStatusList
                  user={statusPayload}
                  interactive
                  onSelect={setSelectedStatusKey}
                />
              </>
            }
          >
            <section className={s.summary}>
              <div className={s.statsGrid}>
                {/* Плитка трафика */}
                <Card className={s.statCard}>
                  <p className={s.statLabel}>Трафик</p>
                  <div className={s.statBody}>
                    <div className={s.statPrimaryRow}>
                      <p className={s.statValue}>
                        {usedGb.toFixed(2)}
                        <span className={s.statUnit}>ГБ</span>
                      </p>
                    </div>
                    <div className={s.statSecondaryRow}>
                      <p className={s.statSub}>
                        из {DEFAULT_TRAFFIC_LIMIT_GB} ГБ
                      </p>
                    </div>
                  </div>
                  <ProgressBar value={trafficPct} variant="traffic" />
                </Card>

                {/* Плитка подписки — значение зависит от expiryTier */}
                <Card className={s.statCard}>
                  <p className={s.statLabel}>Подписка</p>
                  <div className={s.statBody}>
                    <div className={s.statPrimaryRow}>
                      <div className={s.subValueWrap}>
                        {/* Иконка часов — только когда меньше суток */}
                        {subscriptionValue.icon && (
                          <Clock size={14} className={subscriptionColor} />
                        )}
                        <p className={cn(s.subValue, subscriptionColor)}>
                          {subscriptionValue.text}
                        </p>
                        {/* Единица измерения «дн.» — только для дней */}
                        {subscriptionValue.unit && (
                          <span className={s.subUnit}>
                            {subscriptionValue.unit}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className={s.statSecondaryRow}>
                      <p className={s.subValueSub}>{subscriptionValue.sub}</p>
                    </div>
                  </div>
                  <ProgressBar value={expiryPct} variant="expiry" />
                </Card>
              </div>

              <div className={s.expiry}>
                <span>Подписка до</span>
                <span>
                  {expiryDateValue ? (
                    <>
                      {" "}
                      {expiryDateValue} · {expiryTimeValue}
                    </>
                  ) : (
                    "Дата не установлена"
                  )}
                </span>
              </div>
            </section>
            {/* -- Онбординг-гайд — показываем пока нет даты истечения -- */}
            {!expiresAt && <Guide />}
            {isActive && (
              <div className={s.connectionCard}>
                <ConnectionCard />
              </div>
            )}{" "}
            <Card className={s.paymentCard}>
              <div className={s.paymentMain}>
                <div className={s.paymentLogo}>
                  <SbpLogo />
                </div>
                <div className={s.paymentText}>
                  <p className={s.paymentTitle}>Оплата через СБП</p>
                  <p className={s.paymentHint}>
                    {paymentAmount} за {paymentPeriodDays} дней доступа
                  </p>

                  {currentPaymentOrder && (
                    <p className={s.paymentOrder}>
                      Счёт {currentPaymentOrder.order_number}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                className={s.paymentAction}
                onClick={handleSbpPayment}
                disabled={createSbpPayment.isPending}
              >
                {createSbpPayment.isPending && (
                  <Loader2 size={16} className={s.paymentActionIcon} />
                )}
                {hasPendingPayment ? "Продолжить" : "Оплатить"}
              </button>
              <p className={s.paymentNotice}>
                Оплатить можно не ранее чем за{" "}
                {paymentPlan?.renewal_window_days ?? 7} дней до окончания
                подписки
              </p>
            </Card>
            {/* -- График трафика ---------------------------------- */}
            {isActive && <TrafficChart />}
          </PageCard>
        </div>{" "}
        {/* -- Строка подключения + выбор сервера ------------------ */}
        {isActive && (
          <aside className={s.servers}>
            <div className={s.serverSection}>
              {/* Заголовок блока серверов */}
              <div className={s.serverHeader}>
                <p className={s.serverLabel}>Серверы</p>
                <span className={s.serverCount}>{activeServers.length}</span>
              </div>

              {activeServers.length === 0 ? (
                // Заглушка — нет активных серверов
                <div className={s.emptyState}>
                  <div className={s.emptyIcon}>
                    <ServerOff size={18} />
                  </div>
                  <div className={s.emptyText}>
                    <p className={s.emptyTitle}>Нет доступных серверов</p>
                    <p className={s.emptyHint}>
                      Активные серверы временно недоступны
                    </p>
                  </div>
                </div>
              ) : (
                // Список серверов для выбора
                <ServerSelector
                  servers={activeServers}
                  selectedServerId={selectedServer?.id ?? null}
                  onSelect={setSelectedServer}
                />
              )}
            </div>
          </aside>
        )}
      </div>

      {selectedStatus && (
        <Modal
          open
          onClose={() => setSelectedStatusKey(null)}
          title={selectedStatus.label}
          description="Что означает этот статус"
          size="sm"
        >
          <div className={s.statusModalBody}>
            <UserStatusList
              user={{
                role: selectedStatus.key === "admin" ? "admin" : "user",
                statuses:
                  selectedStatus.key === "admin" ? [] : [selectedStatus.key],
              }}
              className={s.statusModalStatus}
            />
            <p className={s.statusModalText}>{selectedStatus.description}</p>
          </div>
        </Modal>
      )}
    </>
  );
}
