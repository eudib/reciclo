import type { Listing, User } from "@/lib/db/types";
import { verifiedSteps } from "@/lib/verification";

export type Rarity = "comum" | "raro" | "epico" | "lendario";

export interface BadgeStats {
  donations: number;
  deliveries: number;
  listings: number;
  categories: number;
  institutionListings: number;
  repairListings: number;
  recyclableListings: number;
  messagesSent: number;
  conversations: number;
  kgAvoided: number;
  rating: number;
  reviewCount: number;
  profileComplete: boolean;
  verifiedSteps: number;
  createdAt: string;
}

export interface BadgeDef {
  id: string;
  name: string;
  /** Nomes antigos ou no feminino que já vinham no cadastro e contam como conquistado. */
  aliases?: string[];
  rarity: Rarity;
  icon: string;
  description: string;
  howTo: string;
  goal: number;
  unit: string;
  progress: (s: BadgeStats) => number;
  cta?: { label: string; href: string };
  /** Selo de época: quem não ganhou na hora não consegue mais. */
  limited?: boolean;
  /** Só vale pelos dados; ter o nome no cadastro não basta. */
  strict?: boolean;
}

export const RARITY: Record<Rarity, { label: string; xp: number }> = {
  comum: { label: "Comum", xp: 50 },
  raro: { label: "Raro", xp: 120 },
  epico: { label: "Épico", xp: 250 },
  lendario: { label: "Lendário", xp: 500 },
};

const ANUNCIAR = { label: "Anunciar um objeto", href: "/anunciar" };
const EXPLORAR = { label: "Ver o que tem perto", href: "/explorar" };

export const BADGES: BadgeDef[] = [
  {
    id: "novo-membro",
    name: "Novo Membro",
    rarity: "comum",
    icon: "sprout",
    description: "Chegou no ReCiclo. Todo ciclo começa com uma semente.",
    howTo: "Criar sua conta.",
    goal: 1,
    unit: "conta",
    progress: () => 1,
  },
  {
    id: "primeiro-anuncio",
    name: "Primeiro Anúncio",
    rarity: "comum",
    icon: "tag",
    description: "Colocou o primeiro objeto para circular.",
    howTo: "Publicar 1 anúncio.",
    goal: 1,
    unit: "anúncio",
    progress: (s) => s.listings,
    cta: ANUNCIAR,
  },
  {
    id: "perfil-verificado",
    name: "Perfil Verificado",
    rarity: "comum",
    icon: "badge-check",
    description: "Quem doa e quem recebe sabe com quem está falando.",
    howTo: "Confirmar telefone e e-mail em “Verificar perfil”.",
    goal: 2,
    unit: "etapas",
    progress: (s) => s.verifiedSteps,
    cta: { label: "Verificar perfil", href: "/perfil?verificar=1" },
    strict: true,
  },
  {
    id: "bom-de-papo",
    name: "Bom de Papo",
    rarity: "comum",
    icon: "messages",
    description: "Combina tudo pelo chat, sem deixar ninguém no vácuo.",
    howTo: "Enviar 10 mensagens nas conversas.",
    goal: 10,
    unit: "mensagens",
    progress: (s) => s.messagesSent,
    cta: { label: "Abrir conversas", href: "/conversas" },
  },
  {
    id: "maos-abertas",
    name: "Mãos Abertas",
    rarity: "comum",
    icon: "hand-heart",
    description: "Primeira doação entregue. O objeto já mudou de casa.",
    howTo: "Concluir 1 doação.",
    goal: 1,
    unit: "doação",
    progress: (s) => s.donations,
    cta: ANUNCIAR,
  },
  {
    id: "amigo-das-instituicoes",
    name: "Amigo das Instituições",
    rarity: "raro",
    icon: "building",
    description: "Doou para quem atende muita gente de uma vez.",
    howTo: "Publicar 1 anúncio para instituições.",
    goal: 1,
    unit: "anúncio para instituição",
    progress: (s) => s.institutionListings,
    cta: ANUNCIAR,
  },
  {
    id: "casa-variada",
    name: "Desapego Total",
    rarity: "raro",
    icon: "boxes",
    description: "Do armário à garagem: desapegou de tudo um pouco.",
    howTo: "Ter anúncios em 3 categorias diferentes.",
    goal: 3,
    unit: "categorias",
    progress: (s) => s.categories,
    cta: ANUNCIAR,
  },
  {
    id: "mestre-do-reparo",
    name: "Mestre do Reparo",
    rarity: "raro",
    icon: "wrench",
    description: "Sabe que quebrado não é o mesmo que inútil.",
    howTo: "Anunciar 2 objetos com estado “Precisa de reparo”.",
    goal: 2,
    unit: "objetos para reparo",
    progress: (s) => s.repairListings,
    cta: ANUNCIAR,
  },
  {
    id: "amigo-da-reciclagem",
    name: "Amigo da Reciclagem",
    aliases: ["Amiga da Reciclagem"],
    rarity: "raro",
    icon: "recycle",
    description: "Manda para a reciclagem o que não tem mais conserto.",
    howTo: "Anunciar 1 objeto como “Sucata reciclável” ou material de construção.",
    goal: 1,
    unit: "anúncio",
    progress: (s) => s.recyclableListings,
    cta: ANUNCIAR,
  },
  {
    id: "pontual",
    name: "Pontual",
    rarity: "raro",
    icon: "clock",
    description: "Chega na hora combinada. Quem espera agradece.",
    howTo: "Concluir 5 retiradas ou entregas.",
    goal: 5,
    unit: "entregas",
    progress: (s) => s.deliveries,
    cta: EXPLORAR,
  },
  {
    id: "comunidade-verde",
    name: "Comunidade Verde",
    rarity: "raro",
    icon: "leaf",
    description: "Já tirou 100 kg do caminho do lixo.",
    howTo: "Somar 100 kg em doações e anúncios.",
    goal: 100,
    unit: "kg",
    progress: (s) => s.kgAvoided,
    cta: ANUNCIAR,
  },
  {
    id: "top-avaliado",
    name: "Top Avaliado",
    aliases: ["Top Avaliada"],
    rarity: "epico",
    icon: "star",
    description: "A vizinhança confia. E diz isso nas avaliações.",
    howTo: "Ter nota 4.8 ou mais com pelo menos 10 avaliações.",
    goal: 10,
    unit: "avaliações nota 4.8+",
    progress: (s) => (s.rating >= 4.8 ? s.reviewCount : 0),
  },
  {
    id: "doador-confiavel",
    name: "Doador Confiável",
    aliases: ["Doadora Confiável"],
    rarity: "epico",
    icon: "shield",
    description: "Cinco doações e ninguém reclamou de nada.",
    howTo: "Concluir 5 doações mantendo nota 4.5 ou mais.",
    goal: 5,
    unit: "doações",
    progress: (s) => (s.rating >= 4.5 ? s.donations : 0),
    cta: ANUNCIAR,
  },
  {
    id: "super-doador",
    name: "Super Doador",
    aliases: ["Super Doadora"],
    rarity: "epico",
    icon: "gift",
    description: "Dez objetos ganharam uma segunda vida pelas suas mãos.",
    howTo: "Concluir 10 doações.",
    goal: 10,
    unit: "doações",
    progress: (s) => s.donations,
    cta: ANUNCIAR,
  },
  {
    id: "tonelada-do-bem",
    name: "Tonelada do Bem",
    rarity: "lendario",
    icon: "mountain",
    description: "Uma tonelada inteira longe do aterro. Respeito.",
    howTo: "Somar 1.000 kg em doações e anúncios.",
    goal: 1000,
    unit: "kg",
    progress: (s) => s.kgAvoided,
    cta: ANUNCIAR,
  },
  {
    id: "pioneiro",
    name: "Pioneiro",
    rarity: "lendario",
    icon: "flag",
    description: "Chegou no começo do ReCiclo, quando o app ainda era só um bairro.",
    howTo: "Criar a conta entre julho e dezembro de 2026. Depois disso o selo não é mais distribuído.",
    goal: 1,
    unit: "conta",
    progress: (s) => {
      const t = new Date(s.createdAt).getTime();
      return t >= Date.parse("2026-07-01T00:00:00-03:00") && t < Date.parse("2027-01-01T00:00:00-03:00") ? 1 : 0;
    },
    limited: true,
    strict: true,
  },
];

export function computeStats(
  user: User,
  listings: Listing[],
  messagesSent: number,
  conversations: number
): BadgeStats {
  const mine = listings.filter((l) => l.ownerId === user.id);
  return {
    donations: user.donationsCompleted,
    deliveries: user.deliveriesCompleted,
    listings: mine.length,
    categories: new Set(mine.map((l) => l.category)).size,
    institutionListings: mine.filter((l) => l.destinationType === "institution").length,
    repairListings: mine.filter((l) => l.condition === "Precisa de reparo").length,
    recyclableListings: mine.filter(
      (l) => l.condition === "Sucata reciclável" || l.category === "Materiais de Construção"
    ).length,
    messagesSent,
    conversations,
    kgAvoided: Math.round(user.donationsCompleted * 18.5 + mine.reduce((acc, l) => acc + (l.weightKg || 10), 0)),
    rating: user.rating,
    reviewCount: user.reviewCount,
    profileComplete: !!(user.avatar && user.phone && user.bio?.trim()),
    verifiedSteps: verifiedSteps(user),
    createdAt: user.createdAt,
  };
}

export interface BadgeState {
  def: BadgeDef;
  current: number;
  unlocked: boolean;
}

export function evaluateBadges(user: User, stats: BadgeStats): BadgeState[] {
  const awarded = new Set(user.badges.map((b) => b.toLowerCase()));
  return BADGES.map((def) => {
    const current = Math.max(0, def.progress(stats));
    const byName = !def.strict && [def.name, ...(def.aliases ?? [])].some((n) => awarded.has(n.toLowerCase()));
    const unlocked = byName || current >= def.goal;
    return { def, current: unlocked ? Math.max(current, def.goal) : current, unlocked };
  });
}

/** Níveis: cada selo dá XP pela raridade. */
const LEVELS = [
  { xp: 0, title: "Semente" },
  { xp: 150, title: "Broto" },
  { xp: 400, title: "Muda" },
  { xp: 800, title: "Árvore do Bairro" },
  { xp: 1400, title: "Floresta" },
  { xp: 2200, title: "Guardião do Ciclo" },
];

export function levelFor(xp: number) {
  let idx = 0;
  LEVELS.forEach((l, i) => {
    if (xp >= l.xp) idx = i;
  });
  const next = LEVELS[idx + 1];
  return {
    level: idx + 1,
    title: LEVELS[idx].title,
    xp,
    floor: LEVELS[idx].xp,
    next: next?.xp ?? null,
    nextTitle: next?.title ?? null,
  };
}
