import { useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Check,
  ChevronDown,
  ClipboardPaste,
  Plus,
} from "lucide-react";
import {
  DropDownMenu,
  DropDownMenuContent,
  DropDownMenuItem,
  DropDownMenuTrigger,
} from "@/components/ui/DropDownMenu";
import { TabHighlight } from "@/components/ui/TabHighlight";
import { useTabHighlight } from "@/hooks/useTabHighlight";
import { Link } from "wouter";
import { PLATFORMS, type Platform } from "./platforms";
import { Steps, Step } from "./Panel";
import { Support } from "./Support";
import s from "./Guide.module.css";

const preference = "htrbox.guide.platform";

function initialPlatform() {
  try {
    const saved = sessionStorage.getItem(preference);
    const match = PLATFORMS.find((item) => item.id === saved);
    if (match) return match;
  } catch {
    // Без доступа к хранилищу используем систему устройства.
  }
  const ua = navigator.userAgent;
  const id = /Android/i.test(ua)
    ? "android"
    : /iPhone|iPad|iPod/i.test(ua) ||
        (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1)
      ? "ios"
      : /Windows/i.test(ua)
        ? "windows"
        : /Linux/i.test(ua)
          ? "linux"
          : "macos";
  return PLATFORMS.find((item) => item.id === id) ?? PLATFORMS[0];
}

function PlatformLabel({ item }: { item: Platform }) {
  return (
    <>
      <span aria-hidden>
        <item.Icon />
      </span>
      {item.name}
    </>
  );
}

export function Guide() {
  const [platform, setPlatform] = useState(initialPlatform);
  const track = useTabHighlight<HTMLDivElement>(platform.id);

  function choose(item: Platform) {
    setPlatform(item);
    try {
      sessionStorage.setItem(preference, item.id);
    } catch {
      // Выбор остаётся доступен до ухода со страницы.
    }
  }

  return (
    <>
      <header className={s.devices}>
        <h1>Ваше устройство</h1>
        <div
          className={s.platforms}
          role="group"
          aria-label="Выберите устройство"
        >
          <div className={s.track} ref={track}>
            {PLATFORMS.map((item) => (
              <button
                type="button"
                className={s.platform}
                key={item.id}
                aria-pressed={platform.id === item.id}
                onClick={() => choose(item)}
              >
                <PlatformLabel item={item} />
              </button>
            ))}
            <TabHighlight>
              {PLATFORMS.map((item) => (
                <span className={s.platform} key={item.id}>
                  <PlatformLabel item={item} />
                </span>
              ))}
            </TabHighlight>
          </div>
        </div>
        <DropDownMenu>
          <DropDownMenuTrigger
            className={s.device}
            aria-label={`Устройство: ${platform.name}`}
          >
            <PlatformLabel item={platform} />
            <ChevronDown size={16} aria-hidden />
          </DropDownMenuTrigger>
          <DropDownMenuContent align="end" aria-label="Выберите устройство">
            {PLATFORMS.map((item) => (
              <DropDownMenuItem
                key={item.id}
                onSelect={() => choose(item)}
                aria-current={platform.id === item.id}
              >
                <span aria-hidden>
                  <item.Icon size={18} />
                </span>
                {item.name}
                {platform.id === item.id && (
                  <Check size={16} className={s.check} aria-hidden />
                )}
              </DropDownMenuItem>
            ))}
          </DropDownMenuContent>
        </DropDownMenu>
      </header>

      <Steps platform={platform.id}>
        <Step title={`Установите ${platform.clientName}`}>
          <p>
            {platform.clientNote}{" "}
            {platform.clientLink && (
              <a
                className={s.link}
                href={platform.clientLink.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {platform.clientLink.label}
                <ArrowUpRight size={14} aria-hidden />
              </a>
            )}
          </p>
          <a
            className={s.download}
            href={platform.downloadUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className={s.logo} aria-hidden>
              {platform.clientIcon}
            </span>
            {platform.downloadLabel}
            <ArrowUpRight size={16} aria-hidden />
          </a>
        </Step>
        <Step title="Скопируйте ключ в профиле">
          <p>
            В разделе «Подключение» выберите сервер и нажмите «Скопировать
            ключ». Затем вернитесь к инструкции. Если ключа нет, проверьте
            статус подписки.
          </p>
          <Link className={s.profile} href="/profile">
            Открыть профиль <ArrowRight size={16} aria-hidden />
          </Link>
        </Step>
        <Step title="Добавьте ключ в Happ">
          <p>
            Откройте Happ на этом устройстве. Нажмите «+» и выберите импорт из
            буфера обмена. Если появится запрос на вставку, разрешите её.
          </p>
          <div className={s.path}>
            <span aria-hidden>
              <Plus size={18} />
            </span>
            <ArrowRight size={16} aria-hidden />
            <span>
              <ClipboardPaste size={17} aria-hidden />
              {platform.importAction}
            </span>
          </div>
        </Step>
        <Step title="Проверьте подключение">
          <p>
            {platform.connectAction} Если профиль не появился, скопируйте ключ
            ещё раз и повторите импорт.
          </p>
          <div className={s.verify}>
            <p>
              Когда Happ покажет, что соединение установлено, откройте любой
              сайт в браузере для проверки.
            </p>
          </div>
        </Step>
      </Steps>
      <Support />
    </>
  );
}
