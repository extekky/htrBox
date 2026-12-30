import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { StatusChip } from "@/components/users/StatusBadge";
import { cn } from "@/lib/cn";
import {
  getResolvedUserStatuses,
  type ResolvedUserStatusKey,
  type UserStatusCarrier,
} from "@/lib/userStatuses";
import s from "./UserStatusList.module.css";

interface UserStatusListProps {
  user: UserStatusCarrier;
  interactive?: boolean;
  compact?: boolean;
  className?: string;
}

export function UserStatusList({
  user,
  interactive = false,
  compact = false,
  className,
}: UserStatusListProps) {
  const [selectedKey, setSelectedKey] = useState<ResolvedUserStatusKey | null>(
    null,
  );
  const statuses = getResolvedUserStatuses(user);
  const selected = statuses.find(({ key }) => key === selectedKey);

  if (statuses.length === 0) {
    return null;
  }

  return (
    <div className={cn(s.root, className)}>
      {statuses.map(({ key, Icon, tone, label }) => (
        <StatusChip
          key={key}
          className={tone}
          interactive={interactive}
          iconOnly
          compact={compact}
          onClick={interactive ? () => setSelectedKey(key) : undefined}
          ariaLabel={label}
          title={label}
        >
          <Icon className={s.icon} aria-hidden="true" />
        </StatusChip>
      ))}
      {interactive && selected && (
        <Modal
          open
          size="sm"
          onClose={() => setSelectedKey(null)}
          title={
            <span className={cn(s.statusTitle, selected.tone)}>
              <selected.Icon aria-hidden="true" />
              {selected.label}
            </span>
          }
          description={selected.description}
        />
      )}
    </div>
  );
}
