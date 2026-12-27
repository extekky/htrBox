import type { ReactNode } from "react";
import { Check, LoaderCircle, X } from "lucide-react";
import s from "./ModalActions.module.css";

type ModalActionsProps = {
  label: string;
  children?: ReactNode;
  onCancel?: () => void;
  loading?: boolean;
  cancelLabel?: string;
  danger?: boolean;
} & (
  | { formId: string; onConfirm?: never }
  | { formId?: never; onConfirm: () => void }
);

export function ModalCancel({
  onCancel,
  cancelLabel = "Закрыть",
  loading,
}: {
  onCancel: () => void;
  cancelLabel?: string;
  loading?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={loading}
      onClick={onCancel}
      className={s.cancel}
      aria-label={cancelLabel}
      title={cancelLabel}
    >
      <X aria-hidden size={20} strokeWidth={2.25} />
    </button>
  );
}

export function ModalActions({
  formId,
  children,
  label,
  onCancel,
  loading,
  cancelLabel = "Отмена",
  danger,
  onConfirm,
}: ModalActionsProps) {
  return (
    <>
      {onCancel && (
        <ModalCancel
          onCancel={onCancel}
          cancelLabel={cancelLabel}
          loading={loading}
        />
      )}
      {children}
      <button
        type={onConfirm ? "button" : "submit"}
        form={formId}
        onClick={onConfirm}
        disabled={loading}
        aria-busy={loading}
        aria-label={label}
        title={label}
        className={danger ? s.danger : s.submit}
      >
        {loading ? (
          <LoaderCircle aria-hidden size={20} className={s.spinner} />
        ) : (
          <Check aria-hidden size={22} strokeWidth={2.25} />
        )}
      </button>
    </>
  );
}
