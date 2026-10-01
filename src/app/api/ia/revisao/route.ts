import { NextRequest, NextResponse } from "next/server";
import { AIError, askVision } from "@/lib/ai/vision";
import { CONDITION_TOKENS, ConditionState } from "@/lib/tokens";

export const maxDuration = 60;

const CONDITIONS = Object.keys(CONDITION_TOKENS) as ConditionState[];

interface Revisao {
  decision: "aceita" | "ajustada" | "mantida";
  finalCondition: ConditionState;
  notes: string;
}

/*
 * Segunda opinião: quem anunciou discorda do laudo. A IA olha de novo as fotos
 * (incluindo as fotos extras da contestação) junto com o argumento da pessoa.
 */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const { photos, title, originalCondition, requestedCondition, reason, justification } = body as Record<string, any>;
  if (!Array.isArray(photos) || photos.length === 0) {
    return NextResponse.json({ error: "Envie as fotos do objeto." }, { status: 400 });
  }

  const prompt = `Você é a revisão do ReCiclo, um app de doação. Um laudo automático classificou o objeto
"${String(title || "").slice(0, 100)}" como "${originalCondition}"${justification ? ` (motivo: "${String(justification).slice(0, 300)}")` : ""}.
Quem anunciou discorda e acha que o estado é "${requestedCondition}". O argumento da pessoa:
"${String(reason || "").slice(0, 600)}"

Olhe todas as fotos de novo. As últimas podem ter sido enviadas agora, para mostrar detalhes.
Decida pelo que as fotos mostram, não pelo argumento. Seja justo nos dois sentidos:
- Só melhore o estado se as fotos derem razão à pessoa. Na dúvida, mantenha o laudo.
- "Novo" exige sinal claro de que nunca foi usado (etiqueta, embalagem, plástico). Objeto usado e bem cuidado é "Seminovo" no máximo.
- Se as fotos mostrarem um estado diferente dos dois, escolha esse.

Estados possíveis, do melhor para o pior: ${JSON.stringify(CONDITIONS)}.

Responda somente com JSON:
{
  "decision": "aceita" se a pessoa tem razão, "ajustada" se o estado certo é outro diferente dos dois, "mantida" se o laudo original estava certo,
  "finalCondition": um dos estados acima,
  "notes": "no máximo 2 frases curtas em português, falando com a pessoa (você), citando o que aparece nas fotos. Sem frases prontas como 'após análise detalhada'."
}`;

  try {
    const { result, provider } = await askVision<Partial<Revisao>>(prompt, photos);
    const finalCondition = CONDITIONS.includes(result.finalCondition as ConditionState)
      ? (result.finalCondition as ConditionState)
      : (originalCondition as ConditionState);
    const decision: Revisao["decision"] =
      finalCondition === originalCondition ? "mantida" : finalCondition === requestedCondition ? "aceita" : "ajustada";
    return NextResponse.json({
      success: true,
      provider,
      review: { decision, finalCondition, notes: String(result.notes || "").slice(0, 600) },
    });
  } catch (e) {
    const kind = e instanceof AIError ? e.kind : "falha";
    const status = kind === "sem_chave" ? 503 : kind === "limite" || kind === "ocupada" ? 429 : 502;
    return NextResponse.json({ success: false, error: kind }, { status });
  }
}
