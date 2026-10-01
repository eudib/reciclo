"use client";

import {
  User,
  Listing,
  Institution,
  InterestProposal,
  Conversation,
  ChatMessage,
  ProfessionalReviewTicket,
  DeliveryOrder,
  UserReview,
} from "./types";
import {
  SEED_USERS,
  SEED_INSTITUTIONS,
  SEED_LISTINGS,
  SEED_PROPOSALS,
  SEED_CONVERSATIONS,
  SEED_MESSAGES,
  SEED_REVIEW_TICKETS,
  SEED_USER_REVIEWS,
} from "./seed";

const STORAGE_KEYS = {
  USERS: "reusa_users_v1",
  CURRENT_USER_ID: "reusa_current_user_id_v1",
  LISTINGS: "reusa_listings_v1",
  INSTITUTIONS: "reusa_institutions_v1",
  PROPOSALS: "reusa_proposals_v1",
  CONVERSATIONS: "reusa_conversations_v1",
  MESSAGES: "reusa_messages_v1",
  REVIEW_TICKETS: "reusa_reviews_v1",
  DELIVERY_ORDERS: "reusa_delivery_orders_v1",
  ONBOARDING_SEEN: "reusa_onboarding_seen_v1",
};

function safeGetItem<T>(key: string, defaultValue: T): T {
  if (typeof window === "undefined") return defaultValue;
  try {
    const item = localStorage.getItem(key);
    if (!item) return defaultValue;
    return JSON.parse(item) as T;
  } catch (err) {
    console.error(`Error reading ${key} from localStorage:`, err);
    return defaultValue;
  }
}

export class StorageFullError extends Error {
  constructor() {
    super("O armazenamento do navegador está cheio. Remova algumas fotos ou anúncios antigos e tente de novo.");
  }
}

function safeSetItem<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    // Antes isso era engolido e o anúncio sumia sem aviso
    if (err instanceof DOMException && (err.name === "QuotaExceededError" || err.code === 22)) {
      throw new StorageFullError();
    }
    console.error(`Error saving ${key} to localStorage:`, err);
  }
}

// Inicializa o banco mock com dados do Seed se estiver vazio
export function initDatabase(): void {
  if (typeof window === "undefined") return;

  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    safeSetItem(STORAGE_KEYS.USERS, SEED_USERS);
  }
  // A sessão só começa quando a pessoa entra pela tela de login.
  if (!localStorage.getItem(STORAGE_KEYS.LISTINGS)) {
    safeSetItem(STORAGE_KEYS.LISTINGS, SEED_LISTINGS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.INSTITUTIONS)) {
    safeSetItem(STORAGE_KEYS.INSTITUTIONS, SEED_INSTITUTIONS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.PROPOSALS)) {
    safeSetItem(STORAGE_KEYS.PROPOSALS, SEED_PROPOSALS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.CONVERSATIONS)) {
    safeSetItem(STORAGE_KEYS.CONVERSATIONS, SEED_CONVERSATIONS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.MESSAGES)) {
    safeSetItem(STORAGE_KEYS.MESSAGES, SEED_MESSAGES);
  }
  if (!localStorage.getItem(STORAGE_KEYS.REVIEW_TICKETS)) {
    safeSetItem(STORAGE_KEYS.REVIEW_TICKETS, SEED_REVIEW_TICKETS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.DELIVERY_ORDERS)) {
    safeSetItem(STORAGE_KEYS.DELIVERY_ORDERS, []);
  }
  fixWrongPhotos();
  addSeedVerification();
}

// Quem já tinha os dados salvos antes da verificação existir recebe o estado de exemplo.
const SEED_VERIFICATION: Record<string, User["verification"]> = {
  "user-mariana": { phoneAt: "2023-11-20T10:00:00.000Z", emailAt: "2023-11-20T10:05:00.000Z", documentAt: "2023-11-21T09:00:00.000Z" },
  "user-carlos": { phoneAt: "2024-02-03T14:00:00.000Z", emailAt: "2024-02-03T14:02:00.000Z", documentAt: "2024-02-04T11:30:00.000Z" },
  "user-beatriz": { phoneAt: "2024-03-01T08:00:00.000Z" },
};

function addSeedVerification(): void {
  const users = safeGetItem<User[]>(STORAGE_KEYS.USERS, []);
  let changed = false;
  for (const u of users) {
    if (u.verification === undefined && SEED_VERIFICATION[u.id]) {
      u.verification = SEED_VERIFICATION[u.id];
      changed = true;
    }
  }
  if (changed) safeSetItem(STORAGE_KEYS.USERS, users);
}

// A estante de exemplo estava com a foto de uma calça; corrige quem já tinha os dados salvos.
const PHOTO_FIXES: [string, string][] = [
  ["photo-1594633312681-425c7b97ccd1", "photo-1594620302200-9a762244a156"],
];

function fixWrongPhotos(): void {
  for (const key of [STORAGE_KEYS.LISTINGS, STORAGE_KEYS.CONVERSATIONS, STORAGE_KEYS.PROPOSALS]) {
    const raw = localStorage.getItem(key);
    if (!raw) continue;
    let fixed = raw;
    for (const [wrong, right] of PHOTO_FIXES) fixed = fixed.split(wrong).join(right);
    if (fixed !== raw) localStorage.setItem(key, fixed);
  }
}

export function resetDatabase(): void {
  if (typeof window === "undefined") return;
  safeSetItem(STORAGE_KEYS.USERS, SEED_USERS);
  safeSetItem(STORAGE_KEYS.CURRENT_USER_ID, "user-current");
  safeSetItem(STORAGE_KEYS.LISTINGS, SEED_LISTINGS);
  safeSetItem(STORAGE_KEYS.INSTITUTIONS, SEED_INSTITUTIONS);
  safeSetItem(STORAGE_KEYS.PROPOSALS, SEED_PROPOSALS);
  safeSetItem(STORAGE_KEYS.CONVERSATIONS, SEED_CONVERSATIONS);
  safeSetItem(STORAGE_KEYS.MESSAGES, SEED_MESSAGES);
  safeSetItem(STORAGE_KEYS.REVIEW_TICKETS, SEED_REVIEW_TICKETS);
  safeSetItem(STORAGE_KEYS.DELIVERY_ORDERS, []);
  document.cookie = "reusa_session=user-current; path=/; max-age=2592000; SameSite=Lax";
}

/* ================= USER REPOSITORY ================= */
export async function getUsers(): Promise<User[]> {
  initDatabase();
  return safeGetItem<User[]>(STORAGE_KEYS.USERS, SEED_USERS);
}

export async function getUserById(id: string): Promise<User | null> {
  const users = await getUsers();
  return users.find((u) => u.id === id) || null;
}

export async function getCurrentUser(): Promise<User | null> {
  initDatabase();
  const currentId = safeGetItem<string>(STORAGE_KEYS.CURRENT_USER_ID, "user-current");
  return getUserById(currentId);
}

export async function setCurrentUser(userId: string): Promise<void> {
  safeSetItem(STORAGE_KEYS.CURRENT_USER_ID, userId);
  if (typeof document !== "undefined") {
    document.cookie = `reusa_session=${userId}; path=/; max-age=2592000; SameSite=Lax`;
  }
}

export async function clearCurrentUser(): Promise<void> {
  if (typeof window !== "undefined") {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER_ID);
    document.cookie = "reusa_session=; path=/; max-age=0";
  }
}

export async function updateUser(id: string, updates: Partial<User>): Promise<User> {
  const users = await getUsers();
  const index = users.findIndex((u) => u.id === id);
  if (index === -1) throw new Error("Usuário não encontrado");

  const updatedUser: User = { ...users[index], ...updates };
  users[index] = updatedUser;
  safeSetItem(STORAGE_KEYS.USERS, users);
  return updatedUser;
}

export async function createUser(userData: Omit<User, "id" | "createdAt" | "rating" | "reviewCount" | "donationsCompleted" | "deliveriesCompleted" | "badges">): Promise<User> {
  const users = await getUsers();
  const newUser: User = {
    ...userData,
    id: `user-${Date.now()}`,
    rating: 5.0,
    reviewCount: 0,
    donationsCompleted: 0,
    deliveriesCompleted: 0,
    badges: ["Novo Membro"],
    createdAt: new Date().toISOString(),
  };
  users.push(newUser);
  safeSetItem(STORAGE_KEYS.USERS, users);
  await setCurrentUser(newUser.id);
  return newUser;
}

/** Avaliações escritas sobre uma pessoa; a foto de quem avaliou vem do cadastro atual. */
export async function getUserReviews(userId: string): Promise<UserReview[]> {
  const users = await getUsers();
  return SEED_USER_REVIEWS.filter((r) => r.userId === userId)
    .map((r) => ({ ...r, authorAvatar: users.find((u) => u.id === r.authorId)?.avatar || r.authorAvatar }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/* ================= LISTINGS REPOSITORY ================= */
export async function getListings(): Promise<Listing[]> {
  initDatabase();
  return safeGetItem<Listing[]>(STORAGE_KEYS.LISTINGS, SEED_LISTINGS);
}

export async function getListingById(id: string): Promise<Listing | null> {
  const listings = await getListings();
  return listings.find((item) => item.id === id) || null;
}

export async function createListing(listingData: Omit<Listing, "id" | "createdAt" | "viewsCount">): Promise<Listing> {
  const listings = await getListings();
  const newListing: Listing = {
    ...listingData,
    id: `item-${Date.now()}`,
    createdAt: new Date().toISOString(),
    viewsCount: 1,
  };
  listings.unshift(newListing);
  safeSetItem(STORAGE_KEYS.LISTINGS, listings);

  // Incrementa contagem de anúncios do usuário
  const user = await getUserById(listingData.ownerId);
  if (user) {
    await updateUser(user.id, {
      donationsCompleted: user.donationsCompleted + 1,
    });
  }

  return newListing;
}

export async function updateListing(id: string, updates: Partial<Listing>): Promise<Listing> {
  const listings = await getListings();
  const index = listings.findIndex((l) => l.id === id);
  if (index === -1) throw new Error("Anúncio não encontrado");

  const updated: Listing = { ...listings[index], ...updates };
  listings[index] = updated;
  safeSetItem(STORAGE_KEYS.LISTINGS, listings);
  return updated;
}

export async function deleteListing(id: string): Promise<void> {
  const listings = await getListings();
  const filtered = listings.filter((l) => l.id !== id);
  safeSetItem(STORAGE_KEYS.LISTINGS, filtered);
}

/* ================= INSTITUTIONS REPOSITORY ================= */
export async function getInstitutions(): Promise<Institution[]> {
  initDatabase();
  return safeGetItem<Institution[]>(STORAGE_KEYS.INSTITUTIONS, SEED_INSTITUTIONS);
}

export async function getInstitutionById(id: string): Promise<Institution | null> {
  const institutions = await getInstitutions();
  return institutions.find((inst) => inst.id === id) || null;
}

/* ================= PROPOSALS REPOSITORY ================= */
export async function getProposals(): Promise<InterestProposal[]> {
  initDatabase();
  return safeGetItem<InterestProposal[]>(STORAGE_KEYS.PROPOSALS, SEED_PROPOSALS);
}

export async function getProposalsByListing(listingId: string): Promise<InterestProposal[]> {
  const proposals = await getProposals();
  return proposals.filter((p) => p.listingId === listingId);
}

export async function createProposal(data: Omit<InterestProposal, "id" | "createdAt" | "status">): Promise<InterestProposal> {
  const proposals = await getProposals();
  const newProposal: InterestProposal = {
    ...data,
    id: `prop-${Date.now()}`,
    status: "pendente",
    createdAt: new Date().toISOString(),
  };
  proposals.unshift(newProposal);
  safeSetItem(STORAGE_KEYS.PROPOSALS, proposals);
  return newProposal;
}

export async function updateProposalStatus(id: string, status: "aceito" | "recusado"): Promise<InterestProposal> {
  const proposals = await getProposals();
  const index = proposals.findIndex((p) => p.id === id);
  if (index === -1) throw new Error("Proposta não encontrada");

  proposals[index].status = status;
  safeSetItem(STORAGE_KEYS.PROPOSALS, proposals);

  if (status === "aceito") {
    // Altera o status do anúncio para reservado
    const listingId = proposals[index].listingId;
    await updateListing(listingId, { status: "reservado" });
  }

  return proposals[index];
}

/* ================= CHAT & CONVERSATIONS ================= */
/** O "outro" da conversa depende de quem está vendo: dono e interessado veem um ao outro. */
function forViewer(conv: Conversation, viewerId: string | undefined, users: User[]): Conversation {
  if (!viewerId || !conv.participantIds.includes(viewerId)) return conv;
  const otherId = conv.participantIds.find((id) => id !== viewerId) ?? conv.otherUserId;
  const other = users.find((u) => u.id === otherId);
  if (!other) return conv;
  return { ...conv, otherUserId: other.id, otherUserName: other.name, otherUserAvatar: other.avatar };
}

export async function getConversations(userId: string): Promise<Conversation[]> {
  initDatabase();
  const all = safeGetItem<Conversation[]>(STORAGE_KEYS.CONVERSATIONS, SEED_CONVERSATIONS);
  const users = await getUsers();
  return all
    .filter((c) => c.participantIds.includes(userId))
    .map((c) => forViewer(c, userId, users))
    .sort((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt));
}

export async function getConversationById(id: string, viewerId?: string): Promise<Conversation | null> {
  initDatabase();
  const all = safeGetItem<Conversation[]>(STORAGE_KEYS.CONVERSATIONS, SEED_CONVERSATIONS);
  const conv = all.find((c) => c.id === id);
  return conv ? forViewer(conv, viewerId, await getUsers()) : null;
}

export async function getOrCreateConversation(
  listing: Listing,
  buyer: User
): Promise<Conversation> {
  initDatabase();
  const all = safeGetItem<Conversation[]>(STORAGE_KEYS.CONVERSATIONS, SEED_CONVERSATIONS);
  const existing = all.find(
    (c) =>
      c.listingId === listing.id &&
      c.participantIds.includes(buyer.id) &&
      c.participantIds.includes(listing.ownerId)
  );

  if (existing) return existing;

  const newConv: Conversation = {
    id: `conv-${Date.now()}`,
    listingId: listing.id,
    listingTitle: listing.title,
    listingPhoto: listing.photos[0] || "",
    listingStatus: listing.status,
    participantIds: [buyer.id, listing.ownerId],
    otherUserId: listing.ownerId,
    otherUserName: listing.ownerName,
    otherUserAvatar: listing.ownerAvatar,
    lastMessage: "Conversa iniciada sobre o anúncio",
    lastMessageAt: new Date().toISOString(),
    unreadCount: 0,
  };

  all.unshift(newConv);
  safeSetItem(STORAGE_KEYS.CONVERSATIONS, all);
  return newConv;
}

export async function getMessages(conversationId: string): Promise<ChatMessage[]> {
  initDatabase();
  const all = safeGetItem<ChatMessage[]>(STORAGE_KEYS.MESSAGES, SEED_MESSAGES);
  return all.filter((m) => m.conversationId === conversationId);
}

export async function sendMessage(
  conversationId: string,
  senderId: string,
  text: string,
  imageUrl?: string,
  actionType?: "pickup_proposal" | "shipping_request"
): Promise<ChatMessage> {
  initDatabase();
  const allMessages = safeGetItem<ChatMessage[]>(STORAGE_KEYS.MESSAGES, SEED_MESSAGES);
  const newMessage: ChatMessage = {
    id: `msg-${Date.now()}`,
    conversationId,
    senderId,
    text,
    imageUrl,
    isActionCard: !!actionType,
    actionType,
    createdAt: new Date().toISOString(),
  };
  allMessages.push(newMessage);
  safeSetItem(STORAGE_KEYS.MESSAGES, allMessages);

  // Atualiza conversa
  const allConvs = safeGetItem<Conversation[]>(STORAGE_KEYS.CONVERSATIONS, SEED_CONVERSATIONS);
  const convIndex = allConvs.findIndex((c) => c.id === conversationId);
  if (convIndex !== -1) {
    allConvs[convIndex].lastMessage = text || "Foto enviada";
    allConvs[convIndex].lastMessageAt = newMessage.createdAt;
    safeSetItem(STORAGE_KEYS.CONVERSATIONS, allConvs);
  }

  return newMessage;
}

/* ================= PROFESSIONAL REVIEWS ================= */
export async function updateReviewTicket(
  id: string,
  updates: Partial<ProfessionalReviewTicket>
): Promise<ProfessionalReviewTicket> {
  const all = safeGetItem<ProfessionalReviewTicket[]>(STORAGE_KEYS.REVIEW_TICKETS, SEED_REVIEW_TICKETS);
  const index = all.findIndex((t) => t.id === id);
  if (index === -1) throw new Error("Revisão não encontrada");
  all[index] = { ...all[index], ...updates };
  safeSetItem(STORAGE_KEYS.REVIEW_TICKETS, all);
  return all[index];
}

export async function getReviewTickets(userId?: string): Promise<ProfessionalReviewTicket[]> {
  initDatabase();
  const all = safeGetItem<ProfessionalReviewTicket[]>(STORAGE_KEYS.REVIEW_TICKETS, SEED_REVIEW_TICKETS);
  if (!userId) return all;
  return all.filter((t) => t.userId === userId);
}

export async function createReviewTicket(data: {
  listingId: string;
  listingTitle: string;
  userId: string;
  reason: string;
  extraPhotos: string[];
  originalCondition: any;
  requestedCondition?: any;
}): Promise<ProfessionalReviewTicket> {
  const all = await getReviewTickets();
  const ticket: ProfessionalReviewTicket = {
    id: `rev-${Date.now()}`,
    ...data,
    status: "em_analise",
    expertNotes: "",
    estimatedDays: 0,
    createdAt: new Date().toISOString(),
  };
  all.unshift(ticket);
  safeSetItem(STORAGE_KEYS.REVIEW_TICKETS, all);

  // Só um anúncio disponível muda para "Em revisão"; reservado ou doado continua como está
  const listing = await getListingById(data.listingId);
  await updateListing(data.listingId, {
    professionalReviewId: ticket.id,
    ...(listing?.status === "disponivel" ? { status: "em_revisao_profissional" as const } : {}),
  });

  return ticket;
}

/* ================= DELIVERY ORDERS ================= */
export async function getDeliveryOrders(): Promise<DeliveryOrder[]> {
  initDatabase();
  return safeGetItem<DeliveryOrder[]>(STORAGE_KEYS.DELIVERY_ORDERS, []);
}

export async function createDeliveryOrder(orderData: Omit<DeliveryOrder, "id" | "createdAt" | "status" | "trackingEvents">): Promise<DeliveryOrder> {
  const orders = await getDeliveryOrders();
  const newOrder: DeliveryOrder = {
    ...orderData,
    id: `order-${Date.now()}`,
    status: "aceito",
    trackingEvents: [
      {
        status: "aceito",
        timestamp: new Date().toISOString(),
        description: "Pedido de frete confirmado pela transportadora parceira.",
      },
    ],
    createdAt: new Date().toISOString(),
  };
  orders.unshift(newOrder);
  safeSetItem(STORAGE_KEYS.DELIVERY_ORDERS, orders);

  // Atualiza status do anúncio
  await updateListing(orderData.listingId, { status: "reservado" });

  return newOrder;
}

/** Cancela o frete (só antes do motorista sair) e devolve o objeto ao Explorar. */
export async function cancelDeliveryOrder(id: string): Promise<void> {
  const orders = await getDeliveryOrders();
  const order = orders.find((o) => o.id === id);
  if (!order) return;
  safeSetItem(STORAGE_KEYS.DELIVERY_ORDERS, orders.filter((o) => o.id !== id));
  await updateListing(order.listingId, { status: "disponivel" }).catch(() => {});
}

export async function getDeliveryOrderById(id: string): Promise<DeliveryOrder | null> {
  const orders = await getDeliveryOrders();
  return orders.find((o) => o.id === id) || null;
}
