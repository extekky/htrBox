import type { ComponentType, ReactNode } from "react";
import {
  ANDROID_ICON_PATH,
  APPLE_ICON_PATH,
  HAPP_ICON_PATHS,
  LINUX_ICON_PATH,
  WINDOWS_ICON_PATH,
} from "./iconPaths";

export type Platform = {
  id: "ios" | "android" | "macos" | "windows" | "linux";
  name: string;
  Icon: ComponentType<{ size?: number }>;
  clientName: string;
  clientIcon: ReactNode | null;
  clientNote: string;
  clientLink?: {
    label: string;
    url: string;
  };
  downloadUrl: string;
  downloadLabel: string;
  importAction: string;
  connectAction: string;
};

// ---------------------------------------------------------------
// Иконки платформ
// ---------------------------------------------------------------

function IconWindows({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-label="Windows"
    >
      <path d={WINDOWS_ICON_PATH} />
    </svg>
  );
}

function IconApple({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-label="Apple"
    >
      <path d={APPLE_ICON_PATH} />
    </svg>
  );
}

function IconLinux({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-label="Linux"
    >
      <path d={LINUX_ICON_PATH} />
    </svg>
  );
}

function IconAndroid({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      fill="currentColor"
      aria-label="Android"
    >
      <path d={ANDROID_ICON_PATH} />
    </svg>
  );
}

function IconHapp({ size = 40 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 480 480"
      fill="none"
      aria-label="Happ"
    >
      <rect width="480" height="480" fill="var(--happ-background)" />
      {HAPP_ICON_PATHS.map((path) => (
        <path key={path} d={path} fill="var(--art-paper)" />
      ))}
    </svg>
  );
}

// ---------------------------------------------------------------
// Данные платформ
// clientIcon — настоящий SVG-логотип клиента Happ.
// ---------------------------------------------------------------

export const PLATFORMS: Platform[] = [
  {
    id: "ios",
    name: "iPhone",
    Icon: IconApple,
    clientName: "Happ",
    clientIcon: <IconHapp />,
    clientNote:
      "Откройте App Store и установите Happ Proxy Utility. Если приложения нет в магазине, проверьте регион аккаунта.",
    clientLink: {
      label: "Как сменить регион",
      url: "https://support.apple.com/ru-ru/118283",
    },
    downloadUrl:
      "https://apps.apple.com/am/app/happ-proxy-utility/id6504287215",
    downloadLabel: "App Store",
    importAction: "Import from Clipboard",
    connectAction: "Откройте профиль и включите VPN.",
  },
  {
    id: "android",
    name: "Android",
    Icon: IconAndroid,
    clientName: "Happ",
    clientIcon: <IconHapp />,
    clientNote:
      "На сайте Happ откройте раздел загрузки, выберите Android и скачайте APK. Откройте файл и нажмите «Установить».",
    downloadUrl: "https://happ.info/",
    downloadLabel: "Скачать Happ",
    importAction: "Импорт из буфера обмена",
    connectAction: "Выберите профиль в списке и нажмите «Connect».",
  },
  {
    id: "macos",
    name: "macOS",
    Icon: IconApple,
    clientName: "Happ",
    clientIcon: <IconHapp />,
    clientNote:
      "Установите Happ из Mac App Store. Если приложение недоступно, скачайте DMG для macOS с сайта Happ.",
    clientLink: {
      label: "Сайт Happ",
      url: "https://happ.info/",
    },
    downloadUrl:
      "https://apps.apple.com/am/app/happ-proxy-utility/id6504287215",
    downloadLabel: "Mac App Store",
    importAction: "Import from Clipboard",
    connectAction: "Найдите профиль в списке подключений и включите его.",
  },
  {
    id: "windows",
    name: "Windows",
    Icon: IconWindows,
    clientName: "Happ",
    clientIcon: <IconHapp />,
    clientNote: "На сайте Happ откройте раздел загрузки и выберите Windows x64. Запустите установщик и следуйте подсказкам.",
    downloadUrl: "https://happ.info/",
    downloadLabel: "Скачать Happ",
    importAction: "Вставить из буфера обмена",
    connectAction: "Включите переключатель рядом с профилем.",
  },
  {
    id: "linux",
    name: "Linux",
    Icon: IconLinux,
    clientName: "Happ",
    clientIcon: <IconHapp />,
    clientNote:
      "На сайте Happ выберите Linux. Для Ubuntu и Debian скачайте DEB, для Fedora — RPM, для Arch — PKG. Установите пакет через менеджер программ.",
    downloadUrl: "https://happ.info/",
    downloadLabel: "Скачать Happ",
    importAction: "Вставить из буфера обмена",
    connectAction: "Выберите профиль и нажмите «Подключиться».",
  },
];
