import { Modal } from "@/components/ui/Modal";
import { ModalActions } from "@/components/ui/ModalActions";

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description?: string;
  scrollDescription?: boolean;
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
  scrollDescription,
  confirmLabel = "Подтвердить",
  cancelLabel = "Отмена",
  variant = "destructive",
  loading = false,
}: ConfirmDialogProps) {
  return (
    <Modal
      confirm
      scrollDescription={scrollDescription}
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
