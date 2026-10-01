import { NextRequest, NextResponse } from "next/server";
import { AIError, askVision } from "@/lib/ai/vision";
import { CATEGORIES, CONDITION_TOKENS, ConditionState, ItemCategory, ItemSize } from "@/lib/tokens";

export const maxDuration = 60;

const CONDITIONS = Object.keys(CONDITION_TOKENS) as ConditionState[];

interface Laudo {
  suggestedCategory: ItemCategory;
  suggestedType: string;
  suggestedTitle: string;
  condition: ConditionState;
  justification: string;
  confidence: number;
  estimatedSize: ItemSize;
  estimatedWeightKg: number;
  predominantMaterials: string[];
}

const PROMPT = (hint: string) => `Você avalia objetos usados para o ReCiclo, um app de doação em Sorocaba.
Olhe as fotos com atenção e descreva só o que dá para ver. Não invente defeitos nem qualidades.
${hint ? `Quem anunciou escreveu: "${hint}". Use como pista, mas confie nas fotos.` : ""}

Responda somente com JSON, neste formato:
{
  "suggestedCategory": um de ${JSON.stringify(CATEGORIES)},
  "suggestedType": "tipo específico, ex.: Sofá retrátil, Micro-ondas, Furadeira",
  "suggestedTitle": "título curto para o anúncio, com marca e modelo se aparecerem",
  "condition": um de ${JSON.stringify(CONDITIONS)},
  "justification": "1 ou 2 frases em português dizendo o que nas fotos levou a esse estado (riscos, manchas, peças faltando, desgaste)",
  "confidence": inteiro de 0 a 100, baixo quando as fotos não mostram bem o objeto,
  "estimatedSize": "pequeno" | "medio" | "grande",
  "estimatedWeightKg": número,
  "predominantMaterials": lista de 1 a 4 materiais
}`;

function sanitize(r: Partial<Laudo>): Laudo {
  return {
    suggestedCategory: CATEGORIES.includes(r.suggestedCategory as ItemCategory) ? (r.suggestedCategory as ItemCategory) : "Outros",
    suggestedType: String(r.suggestedType || "Objeto").slice(0, 60),
    suggestedTitle: String(r.suggestedTitle || r.suggestedType || "").slice(0, 80),
    condition: CONDITIONS.includes(r.condition as ConditionState) ? (r.condition as ConditionState) : "Bom",
    justification: String(r.justification || "").slice(0, 400),
    confidence: Math.max(0, Math.min(100, Math.round(Number(r.confidence) || 60))),
    estimatedSize: (["pequeno", "medio", "grande"] as const).includes(r.estimatedSize as ItemSize) ? (r.estimatedSize as ItemSize) : "medio",
    estimatedWeightKg: Math.max(0.1, Math.min(2000, Number(r.estimatedWeightKg) || 5)),
    predominantMaterials: Array.isArray(r.predominantMaterials) ? r.predominantMaterials.slice(0, 4).map(String) : [],
  };
}

export async function POST(req: NextRequest) {
  const { images, titleHint } = await req.json().catch(() => ({}));
  if (!Array.isArray(images) || images.length === 0) {
    return NextResponse.json({ error: "Envie pelo menos uma foto." }, { status: 400 });
  }

  try {
    const { result, provider } = await askVision<Partial<Laudo>>(PROMPT(String(titleHint || "").slice(0, 120)), images);
    return NextResponse.json({ success: true, provider, analysis: sanitize(result) });
  } catch (e) {
    const kind = e instanceof AIError ? e.kind : "falha";
    const status = kind === "sem_chave" ? 503 : kind === "limite" || kind === "ocupada" ? 429 : 502;
    return NextResponse.json({ success: false, error: kind }, { status });
  }
}
