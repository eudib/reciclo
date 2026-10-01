export type ConditionState =
  | "Novo"
  | "Seminovo"
  | "Bom"
  | "Usado com marcas"
  | "Precisa de reparo"
  | "Sucata reciclável";

export type ListingStatus =
  | "disponivel"
  | "em_negociacao"
  | "reservado"
  | "concluido"
  | "em_revisao_profissional"
  | "verificado_especialista";

export type InstitutionStatus =
  | "solicitacao_enviada"
  | "aceita_pela_instituicao"
  | "coleta_agendada"
  | "coletado"
  | "cancelado";

export type DeliveryStatus =
  | "aceito"
  | "a_caminho_coleta"
  | "em_transporte"
  | "entregue";

export type ItemCategory =
  | "Móveis"
  | "Eletrodomésticos"
  | "Eletrônicos"
  | "Roupas e Acessórios"
  | "Brinquedos"
  | "Materiais de Construção"
  | "Outros";

export type ItemSize = "pequeno" | "medio" | "grande";

export interface BadgeStyle {
  label: string;
  bg: string;
  text: string;
  border: string;
  dot: string;
}

// Escala ordenada: do melhor estado (verde escuro) ao pior (cinza).
export const CONDITION_TOKENS: Record<ConditionState, BadgeStyle> = {
  Novo: {
    label: "Novo",
    bg: "bg-emerald-50 dark:bg-emerald-950/60",
    text: "text-emerald-900 dark:text-emerald-200",
    border: "border-emerald-300 dark:border-emerald-800",
    dot: "bg-emerald-800 dark:bg-emerald-300",
  },
  Seminovo: {
    label: "Seminovo",
    bg: "bg-emerald-50 dark:bg-emerald-950/60",
    text: "text-emerald-800 dark:text-emerald-200",
    border: "border-emerald-200 dark:border-emerald-800",
    dot: "bg-emerald-600 dark:bg-emerald-400",
  },
  Bom: {
    label: "Bom",
    bg: "bg-emerald-50/60 dark:bg-emerald-950/40",
    text: "text-emerald-700 dark:text-emerald-300",
    border: "border-emerald-200 dark:border-emerald-900",
    dot: "bg-emerald-400 dark:bg-emerald-500",
  },
  "Usado com marcas": {
    label: "Usado com marcas",
    bg: "bg-amber-50 dark:bg-amber-950/50",
    text: "text-amber-800 dark:text-amber-300",
    border: "border-amber-200 dark:border-amber-800",
    dot: "bg-amber-500",
  },
  "Precisa de reparo": {
    label: "Precisa de reparo",
    bg: "bg-orange-50 dark:bg-orange-950/50",
    text: "text-orange-800 dark:text-orange-300",
    border: "border-orange-200 dark:border-orange-800",
    dot: "bg-orange-600",
  },
  "Sucata reciclável": {
    label: "Sucata reciclável",
    bg: "bg-slate-100 dark:bg-slate-800",
    text: "text-slate-700 dark:text-slate-300",
    border: "border-slate-300 dark:border-slate-700",
    dot: "bg-slate-500",
  },
};

/** Nota de 1 a 6 usada na régua da etiqueta de laudo. */
export const CONDITION_GRADE: Record<ConditionState, number> = {
  Novo: 6,
  Seminovo: 5,
  Bom: 4,
  "Usado com marcas": 3,
  "Precisa de reparo": 2,
  "Sucata reciclável": 1,
};

export const STATUS_TOKENS: Record<ListingStatus, BadgeStyle> = {
  disponivel: {
    label: "Disponível",
    bg: "bg-emerald-50 dark:bg-emerald-950/60",
    text: "text-emerald-800 dark:text-emerald-200",
    border: "border-emerald-200 dark:border-emerald-800",
    dot: "bg-emerald-600",
  },
  em_negociacao: {
    label: "Em negociação",
    bg: "bg-amber-50 dark:bg-amber-950/50",
    text: "text-amber-800 dark:text-amber-300",
    border: "border-amber-200 dark:border-amber-800",
    dot: "bg-amber-500",
  },
  reservado: {
    label: "Reservado",
    bg: "bg-reusa-50 dark:bg-reusa-950",
    text: "text-reusa-800 dark:text-reusa-200",
    border: "border-reusa-200 dark:border-reusa-800",
    dot: "bg-reusa-600",
  },
  concluido: {
    label: "Doado",
    bg: "bg-slate-100 dark:bg-slate-800",
    text: "text-slate-700 dark:text-slate-300",
    border: "border-slate-300 dark:border-slate-700",
    dot: "bg-slate-400",
  },
  em_revisao_profissional: {
    label: "Em revisão",
    bg: "bg-sky-50 dark:bg-sky-950/60",
    text: "text-sky-900 dark:text-sky-200",
    border: "border-sky-300 dark:border-sky-800",
    dot: "bg-sky-600",
  },
  verificado_especialista: {
    label: "Estado revisado",
    bg: "bg-emerald-50 dark:bg-emerald-950/60",
    text: "text-emerald-900 dark:text-emerald-200",
    border: "border-emerald-300 dark:border-emerald-800",
    dot: "bg-emerald-800 dark:bg-emerald-300",
  },
};

export const INSTITUTION_TIMELINE_STEPS = [
  { id: "solicitacao_enviada", label: "Solicitação enviada" },
  { id: "aceita_pela_instituicao", label: "Aceita pela instituição" },
  { id: "coleta_agendada", label: "Coleta agendada" },
  { id: "coletado", label: "Coletado" },
] as const;

export const DELIVERY_STEPS = [
  { id: "aceito", label: "Aceito" },
  { id: "a_caminho_coleta", label: "A caminho da coleta" },
  { id: "em_transporte", label: "Em transporte" },
  { id: "entregue", label: "Entregue" },
] as const;

export const CATEGORIES: ItemCategory[] = [
  "Móveis",
  "Eletrodomésticos",
  "Eletrônicos",
  "Roupas e Acessórios",
  "Brinquedos",
  "Materiais de Construção",
  "Outros",
];

export const CATEGORY_ICONS: Record<ItemCategory, string> = {
  Móveis: "Armchair",
  Eletrodomésticos: "Refrigerator",
  Eletrônicos: "Tv",
  "Roupas e Acessórios": "Shirt",
  Brinquedos: "Gamepad2",
  "Materiais de Construção": "Hammer",
  Outros: "Package",
};
