import type { Tone } from "@/components/admin/ui";

export const DEVIS_STATUS = {
  NEW: { label: "Nouveau", tone: "red" },
  IN_REVIEW: { label: "En étude", tone: "gold" },
  QUOTE_SENT: { label: "Devis envoyé", tone: "blue" },
  WON: { label: "Gagné", tone: "green" },
  LOST: { label: "Sans suite", tone: "neutral" },
} as const satisfies Record<string, { label: string; tone: Tone }>;
export type DevisStatusKey = keyof typeof DEVIS_STATUS;
export const DEVIS_STATUS_KEYS = Object.keys(DEVIS_STATUS) as DevisStatusKey[];

export const MESSAGE_STATUS = {
  NEW: { label: "Non lu", tone: "red" },
  READ: { label: "Lu", tone: "neutral" },
  ARCHIVED: { label: "Archivé", tone: "dark" },
} as const satisfies Record<string, { label: string; tone: Tone }>;
export type MessageStatusKey = keyof typeof MESSAGE_STATUS;

export const SERVICE_STATUS = {
  ACTIVE: { label: "Opérationnel", tone: "green" },
  DEVELOPING: { label: "En développement", tone: "gold" },
  FUTURE: { label: "À venir", tone: "neutral" },
} as const satisfies Record<string, { label: string; tone: Tone }>;

export const ROLE_LABEL = { ADMIN: "Administrateur", EDITOR: "Éditeur" } as const;
