import { Check, LoaderCircle, X } from "lucide-react";
import s from "./ModalActions.module.css";

type ModalActionsProps = {
  label: string;
  onCancel: () => void;
  loading?: boolean;
  cancelLabel?: string;
  danger?: boolean;
} & (
  | { formId: string; onConfirm?: never }
  | { formId?: never; onConfirm: () => void }
);

export function ModalActions({
  formId,
  label,
  onCancel,
  loading,
  cancelLabel = "Отмена",
  danger,
  onConfirm,
}: ModalActionsProps) {
  return (
    <>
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
