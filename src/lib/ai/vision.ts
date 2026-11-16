import { GoogleGenAI } from "@google/genai";

/*
 * IA de visão gratuita. Tenta o Google Gemini (chave grátis no AI Studio) e,
 * se não houver chave ou a cota acabar, o Groq (também grátis, com outra cota).
 * Nenhum dos dois é ilimitado: os dois limitam pedidos por minuto e por dia.
 */

export type AIFailure = "sem_chave" | "limite" | "ocupada" | "falha";

export class AIError extends Error {
  constructor(public kind: AIFailure, message: string) {
    super(message);
  }
}

const MAX_IMAGES = 4;

async function toInline(src: string): Promise<{ mimeType: string; data: string } | null> {
  if (src.startsWith("data:")) {
    const [head, data] = src.split(";base64,");
    if (!data) return null;
    return { mimeType: head.replace("data:", ""), data };
  }
  if (/^https?:\/\//.test(src)) {
    const res = await fetch(src, { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    return { mimeType: res.headers.get("content-type")?.split(";")[0] || "image/jpeg", data: buf.toString("base64") };
  }
  return null;
}

function parseJson<T>(text: string): T {
  const clean = text.replace(/```json|```/g, "").trim();
  const start = clean.indexOf("{");
  const end = clean.lastIndexOf("}");
  return JSON.parse(clean.slice(start, end + 1)) as T;
}

const isRateLimit = (e: unknown) => /429|quota|rate|RESOURCE_EXHAUSTED/i.test(String((e as Error)?.message ?? e));

// O Google aposenta modelos com frequência; o apelido "latest" acompanha a versão nova.
// Se um modelo sumir (404) ou estourar a cota gratuita (429), tenta o próximo.
// O Flash-Lite vem primeiro: responde em poucos segundos e tem a maior cota gratuita.
const GEMINI_MODELS = [
  process.env.GEMINI_MODEL,
  "gemini-flash-lite-latest",
  "gemini-3.1-flash-lite",
  "gemini-2.5-flash-lite",
  "gemini-flash-latest",
  "gemini-3.8-flash",
].filter(
  (m, i, all): m is string => !!m && all.indexOf(m) === i
);
const isMissingModel = (e: unknown) => /404|not found|no longer available|NOT_FOUND/i.test(String((e as Error)?.message ?? e));
// Sobrecarga momentânea do lado do Google: vale tentar outro modelo
const isOverloaded = (e: unknown) => /503|UNAVAILABLE|high demand|overloaded|abort|timeout/i.test(String((e as Error)?.message ?? e));

async function withGemini<T>(prompt: string, images: { mimeType: string; data: string }[]): Promise<T> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
  let last: unknown = null;
  // Duas rodadas: picos de demanda do plano gratuito costumam passar em segundos
  for (const [round, model] of [...GEMINI_MODELS.map((m) => [0, m] as const), ...GEMINI_MODELS.slice(0, 2).map((m) => [1, m] as const)]) {
    if (round === 1 && model === GEMINI_MODELS[0]) await new Promise((r) => setTimeout(r, 2500));
    try {
      const response = await ai.models.generateContent({
        model,
        contents: [{ role: "user", parts: [{ text: prompt }, ...images.map((i) => ({ inlineData: i }))] }],
        config: { responseMimeType: "application/json", temperature: 0.2, abortSignal: AbortSignal.timeout(20_000) },
      });
      return parseJson<T>(response.text || "");
    } catch (e) {
      last = e;
      if (!isMissingModel(e) && !isRateLimit(e) && !isOverloaded(e)) throw e;
      console.warn(`[IA] modelo ${model} indisponível, tentando o próximo`);
    }
  }
  throw last;
}

async function withGroq<T>(prompt: string, images: { mimeType: string; data: string }[]): Promise<T> {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
    signal: AbortSignal.timeout(45_000),
    body: JSON.stringify({
      // O Llama 4 Scout saiu do Groq; o Qwen 3.8 é o modelo com visão disponível no plano gratuito
      model: process.env.GROQ_MODEL || "qwen/qwen3.8-27b",
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            ...images.map((i) => ({ type: "image_url", image_url: { url: `data:${i.mimeType};base64,${i.data}` } })),
          ],
        },
      ],
    }),
  });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  const json = await res.json();
  return parseJson<T>(json.choices?.[0]?.message?.content ?? "");
}

const usable = (k?: string) => !!k && k.trim().length > 10 && !/sua_chave/i.test(k);

/** Manda o pedido com as fotos para a primeira IA disponível e devolve o JSON da resposta. */
export async function askVision<T>(prompt: string, photos: string[]): Promise<{ result: T; provider: string }> {
  const providers = [
    { name: "Google Gemini", ok: usable(process.env.GEMINI_API_KEY), run: withGemini },
    { name: "Groq", ok: usable(process.env.GROQ_API_KEY), run: withGroq },
  ].filter((p) => p.ok);

  if (providers.length === 0) {
    throw new AIError("sem_chave", "Nenhuma chave de IA configurada.");
  }

  const images = (await Promise.all(photos.slice(0, MAX_IMAGES).map((p) => toInline(p).catch(() => null)))).filter(
    (i): i is { mimeType: string; data: string } => !!i
  );
  if (images.length === 0) throw new AIError("falha", "Não foi possível ler as fotos.");

  let lastError: unknown = null;
  for (const p of providers) {
    try {
      return { result: await p.run<T>(prompt, images), provider: p.name };
    } catch (e) {
      lastError = e;
      console.warn(`[IA] ${p.name} falhou:`, String((e as Error)?.message ?? e).slice(0, 300));
    }
  }
  const kind: AIFailure = isRateLimit(lastError) ? "limite" : isOverloaded(lastError) ? "ocupada" : "falha";
  throw new AIError(kind, String((lastError as Error)?.message ?? lastError));
}
