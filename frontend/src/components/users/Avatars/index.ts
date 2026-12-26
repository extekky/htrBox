import type { ComponentType } from "react";
import { CakeAvatar } from "./CakeAvatar";
import { CatAvatar } from "./CatAvatar";
import { OrangeAvatar } from "./OrangeAvatar";
import { DonutAvatar } from "./DonutAvatar";
import { CactusAvatar } from "./CactusAvatar";
import { CloudAvatar } from "./CloudAvatar";
import { MoustacheAvatar } from "./MoustacheAvatar";
import { PillowAvatar } from "./PillowAvatar";
import { ThreadsAvatar } from "./ThreadsAvatar";
import { StoneAvatar } from "./StoneAvatar";
import { MushroomAvatar } from "./MushroomAvatar";
import { SockAvatar } from "./SockAvatar";

// -------------------------------------------------------------
// Все доступные компоненты аватаров
// (порядок важен — хэш выбирает по индексу)
// -------------------------------------------------------------
export const AVATARS: ComponentType[] = [
  MoustacheAvatar,
  CatAvatar,
  OrangeAvatar,
  DonutAvatar,
  CactusAvatar,
  CloudAvatar,
  CakeAvatar,
  StoneAvatar,
  ThreadsAvatar,
  PillowAvatar,
  MushroomAvatar,
  SockAvatar,
];

// -------------------------------------------------------------
// Хэш djb2
// -------------------------------------------------------------

function djb2(str: string): number {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) ^ str.charCodeAt(i);
    hash = hash >>> 0; // беззнаковый 32-bit
  }
  return hash;
}

// -------------------------------------------------------------
// Публичное API — детерминированный выбор аватара
// -------------------------------------------------------------

interface AvatarProps {
  size?: "sm" | "md" | "lg";
}

/**
 * Возвращает компонент аватара, который всегда одинаков для одного username.
 * Корректно обрабатывает null/undefined (возвращает первый аватар).
 */
export function pickAvatar(
  username: string | null | undefined,
): ComponentType<AvatarProps> {
  const input = `av:${username ?? ""}`;
  const index = djb2(input) % AVATARS.length;
  return AVATARS[index];
}
