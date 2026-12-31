import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  USER_STATUS_OPTIONS,
  getUserStatusDefinition,
} from "@/lib/userStatuses";
import type { UserStatusKey } from "@/api/types";
import s from "./UserStatusPicker.module.css";

interface UserStatusPickerProps {
  statuses: UserStatusKey[];
  onToggle: (status: UserStatusKey) => void;
}

export function UserStatusPicker({
  statuses,
  onToggle,
}: UserStatusPickerProps) {
  return (
    <div className={s.root} role="group" aria-label="Статусы пользователя">
      {USER_STATUS_OPTIONS.map((key) => {
        const selected = statuses.includes(key);
        const { Icon, label, tone } = getUserStatusDefinition(key);

        return (
          <button
            key={key}
            type="button"
            aria-pressed={selected}
            onClick={() => onToggle(key)}
            className={cn(s.option, selected && tone)}
          >
            <Icon size="var(--icon-size-action)" aria-hidden />
            <span>{label}</span>
            <Check
              className={s.check}
              size="var(--icon-size-action)"
              aria-hidden
            />
          </button>
        );
      })}
      <p className={s.hint}>
        Можно выбрать несколько статусов. Подписка и доступ меняются на вкладке
        «Основное».
      </p>
    </div>
  );
}
