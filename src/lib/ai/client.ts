"use client";

import type { AIAnalysisReport, Listing, ProfessionalReviewTicket } from "@/lib/db/types";
import type { ConditionState } from "@/lib/tokens";
import { getListingById, updateListing, updateReviewTicket } from "@/lib/db/storage";

export type AIErrorKind = "sem_chave" | "limite" | "ocupada" | "falha" | "rede";

export const AI_ERROR_TEXT: Record<AIErrorKind, string> = {
  sem_chave: "A análise por IA ainda não foi configurada neste site.",
  limite: "A IA gratuita atingiu o limite de pedidos agora. Tente de novo em um minuto.",
  ocupada: "A IA do Google está sobrecarregada neste momento. Costuma passar em segundos: tente de novo.",
  falha: "A IA não conseguiu analisar as fotos desta vez. Tente de novo ou siga sem o laudo.",
  rede: "Sem conexão com o servidor. Confira a internet e tente de novo.",
};

type Result<T> = { ok: true; data: T; provider: string } | { ok: false; error: AIErrorKind };

async function post<T>(url: string, body: unknown, pick: (json: any) => T): Promise<Result<T>> {
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const json = await res.json().catch(() => ({}));
    if (res.ok && json.success) return { ok: true, data: pick(json), provider: json.provider };
    return { ok: false, error: (json.error as AIErrorKind) in AI_ERROR_TEXT ? json.error : "falha" };
  } catch {
    return { ok: false, error: "rede" };
  }
}

export function requestLaudo(photos: string[], titleHint: string) {
  return post<Omit<AIAnalysisReport, "analyzedAt">>("/api/ia/laudo", { images: photos, titleHint }, (j) => j.analysis);
}

export interface ReviewVerdict {
  decision: "aceita" | "ajustada" | "mantida";
  finalCondition: ConditionState;
  notes: string;
}

/**
 * Manda um pedido de revisão para a IA e grava o resultado:
 * o pedido fica "verificado" (estado mudou) ou "rejeitado" (laudo mantido),
 * e o anúncio volta ao Explorar com o estado decidido.
 */
export async function resolveReviewWithAI(ticket: ProfessionalReviewTicket): Promise<Result<ProfessionalReviewTicket>> {
  const listing: Listing | null = await getListingById(ticket.listingId);
  const photos = [...(listing?.photos ?? []), ...ticket.extraPhotos.filter((p) => !listing?.photos.includes(p))];

  const r = await post<ReviewVerdict>(
    "/api/ia/revisao",
    {
      photos,
      title: ticket.listingTitle,
      originalCondition: ticket.originalCondition,
      requestedCondition: ticket.requestedCondition,
      reason: ticket.reason,
      justification: listing?.aiReport?.justification,
    },
    (j) => j.review
  );
  if (!r.ok) return r;

  const changed = r.data.decision !== "mantida";
  const updated = await updateReviewTicket(ticket.id, {
    status: changed ? "verificado" : "rejeitado",
    decision: r.data.decision,
    finalCondition: r.data.finalCondition,
    expertNotes: r.data.notes,
    provider: r.provider,
    resolvedAt: new Date().toISOString(),
  });
  if (listing) {
    await updateListing(listing.id, {
      condition: r.data.finalCondition,
      status: listing.status === "em_revisao_profissional" ? "disponivel" : listing.status,
    });
  }
  return { ok: true, data: updated, provider: r.provider };
}
