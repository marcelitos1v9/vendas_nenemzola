export const statusLabels = {
  pending: "Aguardando pagamento",
  paid: "Pago",
  shipped: "Enviado",
  delivered: "Entregue",
  cancelled: "Cancelado",
} as const;

export const channelLabels = {
  whatsapp: "WhatsApp",
  site: "Site",
  presencial: "Presencial",
} as const;

export const inputClass =
  "w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-sm outline-none transition focus:border-accent focus:ring-4 focus:ring-accent-soft";
