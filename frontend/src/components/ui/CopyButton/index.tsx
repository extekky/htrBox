import { useEffect, useRef, useState } from "react";
import { Copy, Check } from "lucide-react";
import { useToast } from "@/hooks/useToast";
import s from "./CopyButton.module.css";

const RESET_DELAY_MS = 1800;

async function copyToClipboard(text: string) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // В некоторых браузерах доступен только синхронный способ.
    }
  }

  const previous = document.activeElement;
  const { scrollX, scrollY } = window;
  const field = document.createElement("textarea");
  field.className = s.clipboard;
  field.value = text;
  field.readOnly = true;
  field.tabIndex = -1;
  document.body.appendChild(field);
  try {
    field.focus({ preventScroll: true });
    field.select();
    field.setSelectionRange(0, text.length);
    if (!document.execCommand("copy")) throw new Error("Copy failed");
  } finally {
    field.remove();
    if (previous instanceof HTMLElement && previous.isConnected) {
      previous.focus({ preventScroll: true });
    }
    // Старые браузеры могут прокрутить окно при выделении даже с preventScroll.
    if (window.scrollX !== scrollX || window.scrollY !== scrollY) {
      window.scrollTo({ left: scrollX, top: scrollY, behavior: "instant" });
    }
  }
}

export type CopyButtonProps = {
  text: string;
  onCopied?: () => void;
  disabled?: boolean;
} & ({ variant?: "icon" } | { variant: "block"; label?: string });

export function CopyButton(props: CopyButtonProps) {
  const { text, disabled, onCopied } = props;
  const block = props.variant === "block";
  const label = block ? (props.label ?? "Скопировать ключ") : "Копировать";
  const [copied, setCopied] = useState(false);
  const pending = useRef(false);
  const { error } = useToast();

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), RESET_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function handleClick() {
    if (pending.current || copied || disabled) return;
    pending.current = true;
    try {
      await copyToClipboard(text);
    } catch {
      error("Не удалось скопировать", "Выделите текст и скопируйте вручную");
      return;
    } finally {
      pending.current = false;
    }
    setCopied(true);
    onCopied?.();
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      aria-label={copied ? "Скопировано" : label}
      title={block ? undefined : copied ? "Скопировано" : label}
      data-copied={copied}
      className={block ? s.blockRoot : s.iconRoot}
    >
      <span className={s.normal} aria-hidden>
        <Copy size={block ? "var(--icon-size-inline)" : 14} />
        {block && label}
      </span>
      <span className={s.success} aria-hidden>
        <Check
          size={block ? "var(--icon-size-inline)" : 16}
          strokeWidth={block ? 2 : 2.5}
        />
        {block && "Скопировано"}
      </span>
    </button>
  );
}
