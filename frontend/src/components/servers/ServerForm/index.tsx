import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal } from "@/components/ui/Modal";
import { ModalActions } from "@/components/ui/ModalActions";
import { useCreateServer, useUpdateServer } from "@/hooks/useServers";
import { useToast } from "@/hooks/useToast";
import {
  createServerSchema,
  updateServerSchema,
  type CreateServerFormValues,
  type UpdateServerFormValues,
} from "@/lib/validators";
import type { ServerAdminResponse } from "@/api/types";
import { ServerForm } from "./ServerForm";

interface ServerCreateModalProps {
  onClose: () => void;
}

export function ServerCreateModal({ onClose }: ServerCreateModalProps) {
  const { mutate: createServer, isPending } = useCreateServer();
  const { success, error } = useToast();

  const formId = "server-create-form";
  const form = useForm<CreateServerFormValues>({
    resolver: zodResolver(createServerSchema),
    defaultValues: {
      port: 443,
      label: "VPN",
      protocol: "hysteria2",
      active: true,
    },
  });

  function onSubmit(values: CreateServerFormValues) {
    createServer(
      {
        ...values,
        domain: values.domain?.trim() || null,
        hysteria_url: values.hysteria_url?.trim() || null,
        label: values.label || "VPN",
      },
      {
        onSuccess: () => {
          success("Сервер добавлен");
          onClose();
        },
        onError: (e) => error("Ошибка добавления сервера", e.message),
      },
    );
  }

  return (
    <Modal
      loading={isPending}
      open
      onClose={onClose}
      title="Новый сервер"
      description="Регистрация VPN-сервера Hysteria2"
      size="lg"
      footer={
        <ModalActions
          formId={formId}
          label="Добавить"
          onCancel={onClose}
          loading={isPending}
        />
      }
    >
      <FormProvider {...form}>
        <ServerForm
          id={formId}
          editing={false}
          onSubmit={form.handleSubmit(onSubmit)}
        />
      </FormProvider>
    </Modal>
  );
}

interface ServerEditModalProps {
  server: ServerAdminResponse;
  onClose: () => void;
}

export function ServerEditModal({ server, onClose }: ServerEditModalProps) {
  const { mutate: updateServer, isPending } = useUpdateServer();
  const { success, error } = useToast();

  const formId = "server-edit-form";
  const form = useForm<UpdateServerFormValues>({
    resolver: zodResolver(updateServerSchema),
    defaultValues: {
      country: server.country,
      city: server.city,
      ip: server.ip,
      domain: server.domain ?? "",
      port: server.port,
      label: server.label,
      protocol: server.protocol,
      hysteria_url: server.hysteria_url ?? "",
      active: server.active,
    },
  });

  function onSubmit(values: UpdateServerFormValues) {
    updateServer(
      {
        id: server.id,
        data: {
          ...values,
          // Explicitly send null when domain is empty so the server
          // clears the field — an empty string would be ignored.
          domain: values.domain?.trim() || null,
          hysteria_url: values.hysteria_url?.trim() || null,
        },
      },
      {
        onSuccess: () => {
          success("Сохранено", server.label || server.city);
          onClose();
        },
        onError: (e) => error("Ошибка сохранения сервера", e.message),
      },
    );
  }

  return (
    <Modal
      loading={isPending}
      open
      onClose={onClose}
      title="Редактировать сервер"
      description={`${server.country} · ${server.city} · ${server.ip}`}
      size="lg"
      footer={
        <ModalActions
          formId={formId}
          label="Сохранить"
          onCancel={onClose}
          loading={isPending}
        />
      }
    >
      <FormProvider {...form}>
        <ServerForm
          id={formId}
          editing={true}
          onSubmit={form.handleSubmit(onSubmit)}
        />
      </FormProvider>
    </Modal>
  );
}
