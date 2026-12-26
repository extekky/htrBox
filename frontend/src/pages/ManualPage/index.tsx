import { PageCard } from "@/components/layout/PageCard";
import { useState } from "react";
import {
  CreditCard,
  Shield,
  MessageCircle,
  Send,
  ChevronDown,
  Activity,
  Lock,
  Download,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Zap,
} from "lucide-react";

import { cn } from "@/lib/cn";
import { Card } from "@/components/ui/Card";
import s from "./ManualPage.module.css";

// -------------------------------------------------------------
// Тип акцентного цвета — используется для иконок секций
// -------------------------------------------------------------

type Accent = "primary" | "emerald" | "amber" | "rose";

// -------------------------------------------------------------
// Сворачиваемая секция (аккордеон)
// -------------------------------------------------------------

interface SectionProps {
  id: string;
  icon: React.ReactNode;
  title: string;
  accent?: Accent;
  /** Открыта ли секция по умолчанию */
  defaultOpen?: boolean;
  children: React.ReactNode;
}

function Section({
  id,
  icon,
  title,
  accent = "primary",
  defaultOpen = false,
  children,
}: SectionProps) {
  const [open, setOpen] = useState(defaultOpen);

  // Палитра акцентов для иконок
  const accentMap: Record<Accent, string> = {
    primary: s.sectionAccentPrimary,
    emerald: s.sectionAccentEmerald,
    amber: s.sectionAccentAmber,
    rose: s.sectionAccentRose,
  };

  return (
    <Card
      className={cn(
        s.sectionCard,
        // Слегка приглушаем рамку, когда секция закрыта
        !open && s.sectionCardClosed,
      )}
    >
      {/* Кнопка-заголовок секции */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={s.sectionButton}
        aria-expanded={open}
        aria-controls={`sec-${id}`}
      >
        <div className={s.sectionHead}>
          {/* Иконка с акцентным фоном */}
          <span className={cn(s.sectionAccentBase, accentMap[accent])}>
            {icon}
          </span>
          <span className={s.sectionTitle}>{title}</span>
        </div>

        {/* Стрелка — разворачивается при открытии */}
        <ChevronDown
          size={15}
          className={cn(s.sectionChevron, open && s.sectionChevronOpen)}
        />
      </button>

      {/* Тело секции — видимо только в открытом состоянии */}
      {open && (
        <div id={`sec-${id}`} className={s.sectionBody}>
          {children}
        </div>
      )}
    </Card>
  );
}

// -------------------------------------------------------------
// Карточка статуса аккаунта (активен / неактивен / нейтральный)
// Цветовая схема совпадает с бейджами на странице профиля
// -------------------------------------------------------------

interface StatusCardProps {
  icon: React.ReactNode;
  label: string;
  description: string;
  tone: "emerald" | "amber" | "muted";
}

function StatusCard({ icon, label, description, tone }: StatusCardProps) {
  // Цветовые токены для каждого состояния
  const palette = {
    emerald: {
      wrap: s.statusSuccessWrap,
      icon: s.statusSuccessIcon,
      label: s.statusSuccessLabel,
    },
    amber: {
      wrap: s.statusWarningWrap,
      icon: s.statusWarningIcon,
      label: s.statusWarningLabel,
    },
    muted: {
      wrap: s.statusMutedWrap,
      icon: s.statusMutedIcon,
      label: s.statusMutedLabel,
    },
  };

  const p = palette[tone];

  return (
    <div className={cn(s.statusCard, p.wrap)}>
      <span className={cn(s.statusIcon, p.icon)}>{icon}</span>
      <div>
        <p className={cn(s.statusLabel, p.label)}>{label}</p>
        <p className={s.statusDescription}>{description}</p>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Карточка правила — три визуальных варианта: обычный / предупреждение / запрет
// -------------------------------------------------------------

function RuleCard({
  icon,
  text,
  variant = "default",
}: {
  icon: React.ReactNode;
  text: string;
  variant?: "default" | "warning" | "danger";
}) {
  return (
    <div
      className={cn(
        s.ruleCard,
        variant === "warning" && s.ruleWarningWrap,
        variant === "danger" && s.ruleDangerWrap,
        variant === "default" && s.ruleDefaultWrap,
      )}
    >
      {/* Иконка с цветом под вариант */}
      <span
        className={cn(
          s.ruleIcon,
          variant === "warning" && s.ruleWarningIcon,
          variant === "danger" && s.ruleDangerIcon,
          variant === "default" && s.ruleDefaultIcon,
        )}
      >
        {icon}
      </span>

      {/* Текст правила */}
      <span
        className={cn(
          s.ruleText,
          variant === "warning" && s.ruleWarningText,
          variant === "danger" && s.ruleDangerText,
          variant === "default" && s.ruleDefaultText,
        )}
      >
        {text}
      </span>
    </div>
  );
}

// -------------------------------------------------------------
// Главная страница — «Правила и справка»
// -------------------------------------------------------------

export function ManualPage() {
  return (
    <PageCard title="Правила">
      <div className={s.sections}>
        {/* -------------------------------------------------------------
                            2. Статус аккаунта
                ------------------------------------------------------------- */}
        <Section
          id="status"
          icon={<Activity size={15} />}
          title="Статус аккаунта"
          accent="emerald"
          defaultOpen={true}
        >
          <div className={s.sectionInner}>
            <p className={s.textMuted}>
              Статус показывает, работает ли ваша VPN ссылка прямо сейчас.
            </p>

            {/* Карточки двух состояний */}
            <StatusCard
              icon={<CheckCircle2 size={16} />}
              label="Активен"
              description="Подписка оплачена и активирована. VPN ссылка работает."
              tone="emerald"
            />
            <StatusCard
              icon={<XCircle size={16} />}
              label="Неактивен"
              description="Срок действия подписки закончился или не установлен."
              tone="amber"
            />
          </div>
        </Section>

        {/* -------------------------------------------------------------
                            3. Правила использования
                        ------------------------------------------------------------- */}
        <Section
          id="rules"
          icon={<Shield size={15} />}
          title="Правила использования"
          accent="rose"
        >
          <div className={s.sectionInnerRules}>
            {/* default — просто рекомендация */}
            {/* warning — ограничение трафика */}
            <RuleCard
              icon={<Download size={14} />}
              text="Лимит трафика — не ограничен, но цветовая индикация в профиле ориентирована на 100 Гб."
            />
            {/* danger — запрет */}
            <RuleCard
              icon={<AlertTriangle size={14} />}
              text="Если будет зафиксировано более 3 одновременных подключений с одного ключа — аккаунт блокируется."
            />
          </div>
        </Section>

        {/* -------------------------------------------------------------
                            4. Оплата
                        ------------------------------------------------------------- */}
        <Section
          id="payment"
          icon={<CreditCard size={15} />}
          title="Оплата"
          accent="emerald"
        >
          <div className={s.sectionInner}>
            <div className={s.paymentGrid}>
              <div className={cn(s.paymentPlanCard, s.paymentPlanBase)}>
                <div className={s.paymentPlanHeader}>
                  <div className={s.paymentPlanName}>
                    <Zap size={13} className={s.paymentPlanIcon} />
                    <span className={s.paymentPlanTitle}>Базовый</span>
                  </div>
                </div>

                <div className={s.paymentPrice}>
                  <span className={s.paymentPriceValue}>220</span>
                  <span className={s.paymentPriceUnit}>₽ / мес</span>
                </div>

                <div className={cn(s.paymentFeatures, s.paymentFeaturesBase)}>
                  {["Трафик не ограничен", "До 3x устройств включительно"].map(
                    (feature) => (
                      <div key={feature} className={s.paymentFeature}>
                        <CheckCircle2
                          size={11}
                          className={s.paymentFeatureIcon}
                        />
                        {feature}
                      </div>
                    ),
                  )}
                </div>
              </div>

              <div className={cn(s.paymentPlanCard, s.paymentPlanPlus)}>
                <div className={s.paymentPlanHeader}>
                  <div className={s.paymentPlanName}>
                    <Lock size={13} className={s.paymentPlanPlusIcon} />
                    <span className={s.paymentPlanPlusTitle}>Plus</span>
                  </div>
                  <span className={s.paymentPlanSoon}>Скоро</span>
                </div>

                <p className={s.paymentPlanTeaser}>
                  Расширенный тариф появится позже. Добавим больше возможностей
                  для тех, кому нужен запас.
                </p>

                <div className={cn(s.paymentFeatures, s.paymentFeaturesPlus)}>
                  {["Больше устройств", "Приоритетные улучшения"].map(
                    (feature) => (
                      <div key={feature} className={s.paymentFeature}>
                        <CheckCircle2
                          size={11}
                          className={s.paymentFeaturePlusIcon}
                        />
                        {feature}
                      </div>
                    ),
                  )}
                </div>
              </div>
            </div>
          </div>
        </Section>

        {/* -------------------------------------------------------------
                            5. Поддержка
                ------------------------------------------------------------- */}
        <Section
          id="support"
          icon={<MessageCircle size={15} />}
          title="Поддержка"
          accent="primary"
        >
          <div className={s.sectionInner}>
            <div className={s.supportCard}>
              <div className={s.supportCopy}>
                <p className={s.supportHint}>
                  Поможем с подключением, оплатой или аккаунтом. Укажите ваш
                  логин — так ответим быстрее.
                </p>
              </div>

              <div className={s.supportLinks}>
                <a
                  href="https://t.me/stdoq"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={s.supportLink}
                >
                  <Send size={16} className={s.supportLinkIcon} />
                  <span className={s.supportLinkText}>
                    <span className={s.supportLinkTitle}>Telegram</span>
                  </span>
                </a>
                <a
                  href="https://vk.ru/stdoq"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={s.supportLinkSecondary}
                >
                  <MessageCircle size={16} className={s.supportLinkIcon} />
                  <span className={s.supportLinkText}>
                    <span className={s.supportLinkTitle}>ВКонтакте</span>
                  </span>
                </a>
              </div>
            </div>
          </div>
        </Section>
      </div>
    </PageCard>
  );
}
