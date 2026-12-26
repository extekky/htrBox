import { type ReactNode, useState } from "react";
import { CheckCircle2, Copy, Download, Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import { PLATFORMS, type Platform } from "./platforms";
import { ActivationCallout, HelpSection } from "./Support";
import { Panel, PanelDivider, PanelList } from "./Panel";
import s from "./Guide.module.css";

function Badge({ children }: { children: ReactNode }) {
  return <span className={s.badge}>{children}</span>;
}

// ---------------------------------------------------------------
// Шаг
// ---------------------------------------------------------------

function Step({
  number,
  icon,
  title,
  hint,
  last = false,
  children,
}: {
  number: number;
  icon: ReactNode;
  title: string;
  hint?: string;
  last?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={s.stepRoot}>
      <div className={s.stepAside}>
        <div className={s.stepNumber}>{number}</div>
        {!last && <div className={s.stepLine} />}
      </div>

      <div className={last ? s.stepBodyLast : s.stepBody}>
        <div className={s.stepTitleRow}>
          <span className={s.stepIconWrap}>{icon}</span>
          <h3 className={s.stepTitle}>{title}</h3>
        </div>
        {hint ? <p className={s.stepHint}>{hint}</p> : null}
        <div className={s.stepContent}>{children}</div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------
// Выбор платформы
// ---------------------------------------------------------------

function PlatformButton({
  platform,
  isSelected,
  onClick,
}: {
  platform: Platform;
  isSelected: boolean;
  onClick: () => void;
}) {
  const Icon = platform.Icon;

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        s.platformBtn,
        isSelected ? s.platformBtnSelected : s.platformBtnDefault,
      )}
    >
      <Icon size={19} />
      <span className={s.platformBtnLabel}>{platform.name}</span>
    </button>
  );
}

// ---------------------------------------------------------------
// Карточка клиента (приложения)
// ---------------------------------------------------------------

function ClientCard({ platform }: { platform: Platform }) {
  return (
    <div className={s.clientCard}>
      <div className={s.clientHeader}>
        <span className={s.clientIcon}>
          {platform.clientIcon ?? platform.clientName.charAt(0)}
        </span>
        <p className={s.clientName}>{platform.clientName}</p>
        <a
          href={platform.downloadUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={s.primaryActionButton}
        >
          Скачать · {platform.downloadLabel}
        </a>
      </div>

      {platform.clientNote ? (
        <p className={s.clientNote}>{platform.clientNote}</p>
      ) : null}

      {platform.clientLink ? (
        <a
          href={platform.clientLink.url}
          target="_blank"
          rel="noopener noreferrer"
          className={s.clientLink}
        >
          {platform.clientLink.label}
        </a>
      ) : null}
    </div>
  );
}

// ---------------------------------------------------------------
// Основной компонент
// ---------------------------------------------------------------

export function Guide() {
  const [selectedId, setSelectedId] = useState<Platform["id"] | null>(null);
  const platform = PLATFORMS.find((p) => p.id === selectedId) ?? null;

  return (
    <div className={s.root}>
      <div className={s.header}>
        <h2 className={s.guideTitle}>Подключение за 4 шага</h2>
      </div>

      <ActivationCallout />

      <div className={s.stepsWrap}>
        <Step
          number={1}
          icon={<Download size={16} />}
          title="Скачайте приложение"
          // hint="Нажмите на свою систему — покажем, что установить."
        >
          <div className={s.platformGrid3}>
            {PLATFORMS.slice(0, 3).map((p) => (
              <PlatformButton
                key={p.id}
                platform={p}
                isSelected={selectedId === p.id}
                onClick={() =>
                  setSelectedId((prev) => (prev === p.id ? null : p.id))
                }
              />
            ))}
          </div>
          <div className={s.platformGrid2}>
            {PLATFORMS.slice(3).map((p) => (
              <PlatformButton
                key={p.id}
                platform={p}
                isSelected={selectedId === p.id}
                onClick={() =>
                  setSelectedId((prev) => (prev === p.id ? null : p.id))
                }
              />
            ))}
          </div>
          {platform ? <ClientCard platform={platform} /> : null}
        </Step>

        {platform ? (
          <>
            <Step
              number={2}
              icon={<Copy size={16} />}
              title="Скопируйте ключ подключения"
              hint="Ключ — персональная ссылка на сервер. Он в вашем личном кабинете."
            >
              <Panel>
                <p className={s.panelText}>
                  Выберите сервер и нажмите <Badge>Скопировать ключ</Badge>
                </p>
                <PanelDivider />
                <PanelList
                  items={[
                    "Не редактируйте ключ вручную — в нём зашифрованы ваши данные.",
                    "Если сменили сервер, скопируйте ключ заново — старый перестанет работать.",
                  ]}
                />
              </Panel>
            </Step>

            <Step
              number={3}
              icon={<Plus size={16} />}
              title="Добавьте ключ в приложении"
            >
              <Panel>
                <p className={s.panelText}>
                  Откройте{" "}
                  <span className={s.stepKey}>{platform.clientName}</span> и
                  выберите <Badge>{platform.importAction}</Badge>
                </p>
                <PanelDivider />
                <p className={s.panelText}>
                  Профиль появится в списке автоматически. Если не видно —
                  разверните список профилей.
                </p>
              </Panel>
            </Step>

            <Step
              number={4}
              icon={<CheckCircle2 size={16} />}
              title="Включите VPN и проверьте соединение"
              last
            >
              <Panel>
                <p className={s.panelText}>{platform.connectAction}</p>
                <PanelDivider />
                <PanelList
                  items={[
                    "Убедитесь, что статус подключения активен.",
                    "Откройте любой сайт или видео — если всё загружается, VPN работает.",
                  ]}
                />
              </Panel>
            </Step>

            <HelpSection />
          </>
        ) : null}
      </div>
    </div>
  );
}

export default Guide;
