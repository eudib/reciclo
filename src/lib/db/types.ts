import {
  ConditionState,
  ListingStatus,
  InstitutionStatus,
  DeliveryStatus,
  ItemCategory,
  ItemSize,
} from "../tokens";

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  phone: string;
  cep: string;
  neighborhood: string;
  city: string;
  state: string;
  avatar: string;
  rating: number;
  reviewCount: number;
  donationsCompleted: number;
  deliveriesCompleted: number;
  badges: string[];
  bio?: string;
  createdAt: string;
  /** Data em que cada etapa da verificação foi confirmada. */
  verification?: {
    phoneAt?: string;
    emailAt?: string;
    documentAt?: string;
  };
}

export interface AIAnalysisReport {
  suggestedCategory: ItemCategory;
  suggestedType: string;
  condition: ConditionState;
  justification: string;
  confidence: number; // Ex: 92 (%)
  estimatedSize: ItemSize;
  estimatedWeightKg: number;
  predominantMaterials: string[];
  analyzedAt: string;
  /** Título sugerido pela IA a partir das fotos. */
  suggestedTitle?: string;
  /** Qual IA fez o laudo; ausente quando foi a própria pessoa que informou. */
  provider?: string;
}

export interface Listing {
  id: string;
  title: string;
  description: string;
  category: ItemCategory;
  itemType: string;
  condition: ConditionState;
  aiReport?: AIAnalysisReport;
  photos: string[];
  dimensions: {
    heightCm: number;
    widthCm: number;
    depthCm: number;
  };
  weightKg: number;
  quantity: number;
  needsDisassembly: boolean;
  destinationType: "marketplace" | "institution";
  institutionId?: string;
  institutionCollectionDate?: string;
  institutionCollectionTimeWindow?: string;
  institutionStatus?: InstitutionStatus;
  logisticsType: "pickup" | "delivery" | "both";
  neighborhood: string;
  city: string;
  state: string;
  fullAddress?: string; // Liberado apenas após aceite
  availableTimes: string;
  ownerId: string;
  ownerName: string;
  ownerAvatar: string;
  ownerRating: number;
  status: ListingStatus;
  professionalReviewId?: string;
  createdAt: string;
  viewsCount: number;
  distanceKm?: number; // Calculado em runtime relativo ao CEP do usuário logado
}

export interface Institution {
  id: string;
  name: string;
  type: "ONG" | "Cooperativa de Reciclagem" | "Brechó Solidário" | "Ecoponto";
  logo: string;
  description: string;
  acceptedCategories: ItemCategory[];
  address: string;
  neighborhood: string;
  city: string;
  state: string;
  phone: string;
  whatsapp: string;
  collectionDays: string[];
  collectionTimeWindows: string[];
}

export interface InterestProposal {
  id: string;
  listingId: string;
  listingTitle: string;
  listingPhoto: string;
  interestedUserId: string;
  interestedUserName: string;
  interestedUserAvatar: string;
  interestedUserRating: number;
  interestedUserDistanceKm: number;
  preferenceType: "pickup" | "delivery";
  message: string;
  proposedDate?: string;
  proposedTimeWindow?: string;
  status: "pendente" | "aceito" | "recusado";
  createdAt: string;
}

export interface DeliveryQuote {
  id: string;
  listingId: string;
  partnerName: string;
  partnerLogo: string;
  vehicleType: "motoboy" | "utilitario" | "caminhao";
  vehicleLabel: string;
  price: number;
  estimatedDays: string;
  partnerRating: number;
  includesHelper: boolean;
  includesDisassembly: boolean;
}

export interface DeliveryOrder {
  id: string;
  listingId: string;
  quoteId: string;
  buyerId: string;
  sellerId: string;
  partnerName: string;
  vehicleLabel: string;
  price: number;
  status: DeliveryStatus;
  trackingEvents: {
    status: DeliveryStatus;
    timestamp: string;
    description: string;
  }[];
  deliveryAddress: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  listingId: string;
  listingTitle: string;
  listingPhoto: string;
  listingStatus: ListingStatus;
  participantIds: string[];
  otherUserId: string;
  otherUserName: string;
  otherUserAvatar: string;
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  text: string;
  imageUrl?: string;
  isActionCard?: boolean;
  actionType?: "pickup_proposal" | "shipping_request";
  createdAt: string;
}

export interface ProfessionalReviewTicket {
  id: string;
  listingId: string;
  listingTitle: string;
  userId: string;
  reason: string;
  extraPhotos: string[];
  originalCondition: ConditionState;
  requestedCondition?: ConditionState;
  status: "em_analise" | "verificado" | "rejeitado";
  /** Estado decidido na revisão. */
  finalCondition?: ConditionState;
  decision?: "aceita" | "ajustada" | "mantida";
  provider?: string;
  expertNotes?: string;
  estimatedDays: number;
  createdAt: string;
  resolvedAt?: string;
}

/** Avaliação que uma pessoa deixa para outra depois de uma doação ou entrega. */
export interface UserReview {
  id: string;
  userId: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  rating: number;
  text: string;
  /** Papel de quem foi avaliado na troca. */
  role: "doou" | "recebeu";
  itemTitle: string;
  createdAt: string;
}
