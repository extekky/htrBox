import { Modal } from "@/components/ui/Modal";
import { ModalActions } from "@/components/ui/ModalActions";
import s from "./ConfirmDialog.module.css";

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** "destructive" (красный) | "default" */
  variant?: "destructive" | "default";
  loading?: boolean;
}

// -------------------------------------------------------------
// Компонент диалога подтверждения
// -------------------------------------------------------------

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Подтвердить",
  cancelLabel = "Отмена",
  variant = "destructive",
  loading = false,
}: ConfirmDialogProps) {
  return (
    <Modal
      className={s.confirm}
      confirm
      size="sm"
      open={open}
      onClose={onClose}
      loading={loading}
      title={title}
      description={description}
      footer={
        <ModalActions
          label={confirmLabel}
          cancelLabel={cancelLabel}
          danger={variant === "destructive"}
          onConfirm={onConfirm}
          onCancel={onClose}
          loading={loading}
        />
      }
    />
  );
}
