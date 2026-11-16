"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";
import { Upload, ArrowLeft, X, Building2, Users, ImagePlus, AlertTriangle } from "lucide-react";
import { compressImage, ImageError } from "@/lib/images";
import { useImageDropPaste } from "@/components/ui/ImageDropZone";
import { AI_ERROR_TEXT, AIErrorKind, requestLaudo, resolveReviewWithAI } from "@/lib/ai/client";
import { useAuthStore } from "@/lib/auth/auth-store";
import {
  createListing,
  getInstitutions,
  createReviewTicket,
} from "@/lib/db/storage";
import {
  ConditionState,
  ItemCategory,
  ItemSize,
  CATEGORIES,
} from "@/lib/tokens";
import { Institution, AIAnalysisReport } from "@/lib/db/types";
import { ConditionTag } from "@/components/ui/ConditionTag";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { motion, AnimatePresence } from "motion/react";

// Fotos rápidas pré-configuradas para demonstração prática
const SAMPLE_PHOTOS = [
  {
    name: "Sofá 3 Lugares Suede",
    url: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&auto=format&fit=crop&q=80",
    category: "Móveis",
  },
  {
    name: "Geladeira Inox Duplex",
    url: "https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=800&auto=format&fit=crop&q=80",
    category: "Eletrodomésticos",
  },
  {
    name: "Monitor 29 Polegadas",
    url: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&auto=format&fit=crop&q=80",
    category: "Eletrônicos",
  },
  {
    name: "Furadeira de Impacto",
    url: "https://images.unsplash.com/photo-1504148455328-c376907d081c?w=800&auto=format&fit=crop&q=80",
    category: "Materiais de Construção",
  },
  {
    name: "Bicicleta Infantil",
    url: "https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=800&auto=format&fit=crop&q=80",
    category: "Brinquedos",
  },
];

export default function AnunciarWizardPage() {
  const router = useRouter();
  const { user } = useAuthStore();

  const [currentStep, setCurrentStep] = useState(1);

  // Avançar desliza para a esquerda, voltar desliza para a direita.

  const prevStep = React.useRef(currentStep);

  const stepDirection = currentStep >= prevStep.current ? 1 : -1;

  React.useEffect(() => {

    prevStep.current = currentStep;

  }, [currentStep]);
  const [institutions, setInstitutions] = useState<Institution[]>([]);

  // Step 1: Fotos
  const [photos, setPhotos] = useState<string[]>([SAMPLE_PHOTOS[0].url]);

  // Step 2: Laudo IA
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiReport, setAiReport] = useState<AIAnalysisReport | null>(null);
  const [aiError, setAiError] = useState<AIErrorKind | null>(null);
  const [photoError, setPhotoError] = useState("");
  const [reviewPhotos, setReviewPhotos] = useState<string[]>([]);
  const [publishError, setPublishError] = useState("");
  const [publishPhase, setPublishPhase] = useState<"" | "salvando" | "revisando">("");

  // O aviso de um passo não acompanha a pessoa para o passo seguinte
  React.useEffect(() => {
    setPublishError("");
  }, [currentStep]);

  // Step 3: Revisão Profissional (Contestação)
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewReason, setReviewReason] = useState("");
  const [requestedCondition, setRequestedCondition] = useState<ConditionState>("Seminovo");
  const [hasRequestedReview, setHasRequestedReview] = useState(false);

  // Step 4: Detalhes
  const [title, setTitle] = useState("Sofá Retrátil 3 Lugares Suede Cinza");
  // Enquanto a pessoa não mexer no título e na descrição, a sugestão da IA pode substituir o texto de exemplo
  const [titleTouched, setTitleTouched] = useState(false);
  const [descTouched, setDescTouched] = useState(false);
  const [description, setDescription] = useState(
    "Sofá retrátil confortável, ideal para sala de estar. Em excelente estado de conservação, espumas firmes e sem manchas."
  );
  const [category, setCategory] = useState<ItemCategory>("Móveis");
  const [itemType, setItemType] = useState("Sofá Retrátil");
  const [condition, setCondition] = useState<ConditionState>("Bom");
  const [heightCm, setHeightCm] = useState(105);
  const [widthCm, setWidthCm] = useState(210);
  const [depthCm, setDepthCm] = useState(110);
  const [weightKg, setWeightKg] = useState(50);
  const [quantity, setQuantity] = useState(1);
  const [needsDisassembly, setNeedsDisassembly] = useState(true);

  // Step 5: Destino
  const [destinationType, setDestinationType] = useState<"marketplace" | "institution">("marketplace");
  const [selectedInstitutionId, setSelectedInstitutionId] = useState<string>("");
  const [institutionCollectionDate, setInstitutionCollectionDate] = useState("");
  const [institutionTimeWindow, setInstitutionTimeWindow] = useState("14:00 às 17:00");

  // Step 6: Logística
  const [logisticsType, setLogisticsType] = useState<"both" | "pickup" | "delivery">("both");
  const [neighborhood, setNeighborhood] = useState(user?.neighborhood || "Jardim Santa Rosália");
  const [city, setCity] = useState(user?.city || "Sorocaba");
  const [state, setState] = useState(user?.state || "SP");
  const [availableTimes, setAvailableTimes] = useState("Segunda a Sexta após as 18h ou sábados o dia todo");

  const [isPublishing, setIsPublishing] = useState(false);

  // Ao abrir direto ou dar F5 a conta ainda não carregou quando os campos acima são criados
  useEffect(() => {
    if (!user) return;
    setNeighborhood(user.neighborhood);
    setCity(user.city);
    setState(user.state);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  useEffect(() => {
    getInstitutions().then((data) => {
      setInstitutions(data);
      if (data.length > 0) setSelectedInstitutionId(data[0].id);
    });
  }, []);

  // O laudo pode chegar depois de a pessoa digitar: a decisão usa os valores atuais, não os do clique
  const latestText = React.useRef({ title, description, titleTouched, descTouched });
  latestText.current = { title, description, titleTouched, descTouched };

  // Executa Análise por IA via Route Handler
  const handleAnalyzeWithAI = async () => {
    if (photos.length === 0) return;
    setIsAnalyzing(true);

    setAiError(null);
    const r = await requestLaudo(photos, title);
    setIsAnalyzing(false);
    if (!r.ok) {
      setAiError(r.error);
      return;
    }
    const report: AIAnalysisReport = { ...r.data, provider: r.provider, analyzedAt: new Date().toISOString() };
    setAiReport(report);
    setCategory(report.suggestedCategory);
    setItemType(report.suggestedType);
    setCondition(report.condition);
    if (report.estimatedWeightKg) setWeightKg(report.estimatedWeightKg);
    const now = latestText.current;
    if (report.suggestedTitle && (!now.titleTouched || !now.title.trim())) setTitle(report.suggestedTitle);
    if (report.justification && (!now.descTouched || !now.description.trim())) setDescription(report.justification);
  };

  // A tela abre com o sofá de exemplo; a primeira foto escolhida pela pessoa substitui ele em vez de somar
  const isOnlyDefaultPhoto = (list: string[]) => list.length === 1 && list[0] === SAMPLE_PHOTOS[0].url;

  // Ao trocar o sofá de exemplo, o texto do sofá também sai; o laudo da IA preenche título e descrição
  const resetDefaultTexts = (nextTitle: string, nextCat?: ItemCategory) => {
    if (!latestText.current.titleTouched) setTitle(nextTitle);
    if (nextCat) setCategory(nextCat);
    if (!latestText.current.descTouched) setDescription(`${nextTitle} para doação.`);
  };

  // Fotos novas (botão, arrastar ou Ctrl+V) entram reduzidas e invalidam o laudo antigo
  const addPhotoFiles = async (files: File[]) => {
    setPhotoError("");
    const replacingDefault = isOnlyDefaultPhoto(photos);
    const room = replacingDefault ? 6 : 6 - photos.length;
    if (room <= 0) {
      setPhotoError("Já tem 6 fotos. Remova uma para adicionar outra.");
      return;
    }
    try {
      const added = await Promise.all(files.slice(0, room).map((f) => compressImage(f)));
      setPhotos((prev) => (isOnlyDefaultPhoto(prev) ? added : [...prev, ...added]).slice(0, 6));
      if (replacingDefault) resetDefaultTexts("Objeto para doação");
      setAiReport(null);
      if (files.length > room) setPhotoError(`Só cabiam mais ${room}. As outras ficaram de fora.`);
    } catch (e) {
      setPhotoError(e instanceof ImageError ? e.message : "Não deu para adicionar essa foto.");
    }
  };

  const addReviewFiles = async (files: File[]) => {
    try {
      const added = await Promise.all(files.slice(0, 4 - reviewPhotos.length).map((f) => compressImage(f)));
      setReviewPhotos((prev) => [...prev, ...added].slice(0, 4));
    } catch {}
  };

  useImageDropPaste(addPhotoFiles, "Fotos do objeto", currentStep === 1);
  useImageDropPaste(addReviewFiles, "Fotos para a revisão", isReviewModalOpen);

  // Upload simulado de imagem
  const handleAddSamplePhoto = (sampleUrl: string, sampleTitle: string, sampleCat: ItemCategory) => {
    if (photos.includes(sampleUrl)) return;
    if (isOnlyDefaultPhoto(photos) || photos.length === 0) {
      setPhotos([sampleUrl]);
      resetDefaultTexts(sampleTitle, sampleCat);
    } else {
      if (photos.length >= 6) return;
      setPhotos([...photos, sampleUrl]);
    }
    setAiReport(null);
  };

  const handleRemovePhoto = (idx: number) => {
    setPhotos(photos.filter((_, i) => i !== idx));
    setAiReport(null);
  };

  // Solicitar Revisão Profissional (Contestação)
  const handleConfirmReview = async () => {
    setHasRequestedReview(true);
    setIsReviewModalOpen(false);
  };

  const detailsError = () => {
    if (!title.trim()) return "Escreva um título para o anúncio.";
    if (![heightCm, widthCm, depthCm, weightKg].every((v) => v > 0))
      return "Altura, largura, fundo e peso precisam ser maiores que zero.";
    if (!Number.isInteger(quantity) || quantity < 1) return "A quantidade precisa ser pelo menos 1.";
    return "";
  };

  // Publicação Final do Anúncio
  const handlePublish = async () => {
    if (!user) {
      router.push("/login");
      return;
    }

    setIsPublishing(true);
    setPublishError("");
    setPublishPhase("salvando");
    try {
      const newListing = await createListing({
        title,
        description,
        category,
        itemType,
        condition,
        aiReport: aiReport || {
          suggestedCategory: category,
          suggestedType: itemType,
          condition,
          justification: "Estado informado por quem anunciou.",
          confidence: 0,
          estimatedSize: weightKg > 30 ? "grande" : weightKg > 8 ? "medio" : "pequeno",
          estimatedWeightKg: weightKg,
          predominantMaterials: ["Mistos"],
          analyzedAt: new Date().toISOString(),
        },
        photos: photos.length > 0 ? photos : [SAMPLE_PHOTOS[0].url],
        dimensions: { heightCm, widthCm, depthCm },
        weightKg,
        quantity,
        needsDisassembly,
        destinationType,
        institutionId: destinationType === "institution" ? selectedInstitutionId : undefined,
        institutionCollectionDate: destinationType === "institution" ? institutionCollectionDate : undefined,
        institutionCollectionTimeWindow: destinationType === "institution" ? institutionTimeWindow : undefined,
        institutionStatus: destinationType === "institution" ? "solicitacao_enviada" : undefined,
        logisticsType,
        neighborhood,
        city,
        state,
        availableTimes,
        ownerId: user.id,
        ownerName: user.name,
        ownerAvatar: user.avatar,
        ownerRating: user.rating,
        status: hasRequestedReview ? "em_revisao_profissional" : "disponivel",
      });

      // Se contestou o laudo, cria o ticket no banco
      if (hasRequestedReview) {
        const ticket = await createReviewTicket({
          listingId: newListing.id,
          listingTitle: newListing.title,
          userId: user.id,
          reason: reviewReason || "Quem anunciou acha que o objeto está em estado melhor que o do laudo.",
          extraPhotos: reviewPhotos,
          originalCondition: aiReport?.condition || condition,
          requestedCondition,
        });
        // A IA revisa na hora; se não der, o pedido fica em Revisões para tentar de novo
        setPublishPhase("revisando");
        await resolveReviewWithAI(ticket);
      }

      // Celebração com Confetes!
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.7 },
        colors: ["#18783c", "#3c903c", "#a8cc54", "#c49a6c"],
        disableForReducedMotion: true,
      });

      setTimeout(() => {
        router.push(hasRequestedReview ? "/revisoes" : "/meus-anuncios");
      }, 1500);
    } catch (err) {
      console.error(err);
      setPublishError(err instanceof Error && err.message ? err.message : "Não foi possível publicar. Tente de novo.");
      setIsPublishing(false);
      setPublishPhase("");
    }
  };

  const steps = [
    { num: 1, label: "Fotos" },
    { num: 2, label: "Laudo" },
    { num: 3, label: "Conferir laudo" },
    { num: 4, label: "Detalhes" },
    { num: 5, label: "Destino" },
    { num: 6, label: "Retirada" },
  ];

  const labelCls = "block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5";
  const fieldCls =
    "w-full h-11 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm";
  const stepTitle = "text-3xl sm:text-4xl font-extrabold leading-[0.95] text-slate-950 dark:text-white";
  const stepLead = "mt-2 text-[15px] text-slate-600 dark:text-slate-400 max-w-lg";

  const choice = (active: boolean) =>
    `block w-full text-left p-4 rounded-lg border transition-colors cursor-pointer ${
      active
        ? "border-reusa-700 dark:border-reusa-300 bg-reusa-50 dark:bg-reusa-950/60 ring-1 ring-reusa-700 dark:ring-reusa-300"
        : "border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-500"
    }`;

  const ReportRow = ({ label, value }: { label: string; value: React.ReactNode }) => (
    <div className="flex items-baseline gap-3 py-2">
      <dt className="text-sm text-slate-600 dark:text-slate-400 shrink-0">{label}</dt>
      <span aria-hidden className="flex-1 border-b border-dotted border-slate-400 dark:border-slate-600 -translate-y-1" />
      <dd className="text-sm font-semibold text-slate-900 dark:text-slate-100 text-right">{value}</dd>
    </div>
  );

  return (
    <div className="xl:grid xl:grid-cols-[minmax(0,42rem)_minmax(0,1fr)] xl:gap-x-16 2xl:gap-x-24 items-start">
      {/* Prévia ao vivo: o card como vai aparecer no Explorar */}
      <aside className="hidden xl:block xl:col-start-2 xl:row-start-1 sticky top-8 pt-2" aria-label="Prévia do anúncio">
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Como vai aparecer no Explorar</p>
        <div className="mt-4 max-w-md 2xl:max-w-xl">
          <div className="relative">
            <div className="aspect-[4/3] overflow-hidden rounded-lg bg-slate-200 dark:bg-slate-800">
              {photos[0] ? (
                <motion.img key={photos[0]} src={photos[0]} alt="" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full h-full object-cover" />
              ) : (
                <span className="h-full grid place-items-center text-sm text-slate-500 dark:text-slate-400">Sem foto ainda</span>
              )}
            </div>
            {destinationType === "institution" && (
              <span className="absolute top-3 -right-1 rotate-2 px-2.5 py-1 bg-lime-300/95 text-lime-950 text-xs font-semibold">
                Para instituição
              </span>
            )}
            <ConditionTag condition={condition} className="absolute -bottom-3 left-3" />
          </div>
          <p className="pt-6 text-[17px] font-semibold leading-snug text-slate-900 dark:text-slate-100 line-clamp-2">
            {title || "Título do anúncio"}
          </p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{neighborhood}, {city}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {logisticsType === "both" ? "Retirada ou entrega" : logisticsType === "delivery" ? "Só entrega" : "Só retirada"}
          </p>
          {description && (
            <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400 line-clamp-4">{description}</p>
          )}
        </div>
      </aside>

      <div className="min-w-0 max-w-2xl xl:col-start-1 xl:row-start-1">
      <header>
        <h1 className="text-5xl font-extrabold leading-[0.95] text-slate-950 dark:text-white">
          Anunciar
        </h1>
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
          Passo {currentStep} de {steps.length}:{" "}
          <span className="font-medium text-slate-900 dark:text-slate-100">
            {steps[currentStep - 1].label}
          </span>
        </p>

        <ol className="mt-3 grid grid-cols-6 gap-1.5" aria-label="Passos do anúncio">
          {steps.map((st) => {
            const isDone = st.num < currentStep;
            const isCurrent = st.num === currentStep;
            return (
              <li key={st.num}>
                <button
                  type="button"
                  onClick={() => isDone && setCurrentStep(st.num)}
                  disabled={!isDone}
                  aria-current={isCurrent ? "step" : undefined}
                  aria-label={`Passo ${st.num}: ${st.label}`}
                  className="block w-full py-2 disabled:cursor-default"
                >
                  {/* O trilho fica cinza; a parte verde enche da esquerda ao avançar */}
                  <span className="block h-1.5 rounded-full overflow-hidden bg-slate-300 dark:bg-slate-700">
                    <motion.span
                      className="block h-full w-full origin-left bg-reusa-700 dark:bg-reusa-300"
                      initial={false}
                      animate={{ scaleX: isDone || isCurrent ? 1 : 0 }}
                      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </header>

      <div className="mt-8">
        <AnimatePresence mode="wait" initial={false} custom={stepDirection}>
          <motion.div
            key={currentStep}
            custom={stepDirection}
            variants={{
              enter: (d: number) => ({ opacity: 0, x: d * 28 }),
              center: { opacity: 1, x: 0 },
              exit: (d: number) => ({ opacity: 0, x: d * -28 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
          >
            {currentStep === 1 && (
              <section className="space-y-6">
                <div>
                  <h2 className={stepTitle}>Fotos do objeto</h2>
                  <p className={stepLead}>
                    Fotografe de frente, de lado e os detalhes que mostram o estado. A primeira foto
                    é a capa do anúncio.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {photos.map((url, idx) => (
                    <div
                      key={idx}
                      className="relative aspect-square rounded-lg overflow-hidden bg-slate-200 dark:bg-slate-800"
                    >
                      <img src={url} alt={`Foto ${idx + 1}`} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => handleRemovePhoto(idx)}
                        className="absolute top-2 right-2 p-1.5 rounded-md bg-slate-950/70 text-white hover:bg-slate-950"
                        aria-label={`Remover foto ${idx + 1}`}
                      >
                        <X className="w-4 h-4" />
                      </button>
                      {idx === 0 && (
                        <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-slate-950/75 text-xs text-white">
                          Capa
                        </span>
                      )}
                    </div>
                  ))}

                  {photos.length < 6 && (
                    <label className="flex flex-col items-center justify-center aspect-square rounded-lg border-2 border-dashed border-slate-400 dark:border-slate-600 hover:border-reusa-700 dark:hover:border-reusa-300 cursor-pointer transition-colors p-4 text-center">
                      <Upload className="w-5 h-5 text-slate-600 dark:text-slate-400 mb-2" />
                      <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        Adicionar foto
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        <span className="sm:hidden">Tire uma foto ou escolha da galeria</span>
                        <span className="hidden sm:inline">Clique, arraste ou cole com Ctrl+V</span>
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="sr-only"
                        onChange={(e) => {
                          addPhotoFiles(Array.from(e.target.files ?? []));
                          e.target.value = "";
                        }}
                      />
                    </label>
                  )}
                </div>
                {photoError && (
                  <p role="alert" className="text-sm text-rose-700 dark:text-rose-400">
                    {photoError}
                  </p>
                )}

                <div className="pt-5 border-t border-slate-300 dark:border-slate-700">
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                    Sem foto à mão? Teste com um exemplo:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SAMPLE_PHOTOS.map((sp) => (
                      <button
                        key={sp.name}
                        type="button"
                        onClick={() => handleAddSamplePhoto(sp.url, sp.name, sp.category as ItemCategory)}
                        className="px-3 py-1.5 rounded-md text-sm border border-slate-300 dark:border-slate-700 hover:border-slate-500 transition-colors"
                      >
                        {sp.name}
                      </button>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {currentStep === 2 && (
              <section className="space-y-6">
                <div>
                  <h2 className={stepTitle}>Laudo de conservação</h2>
                  <p className={stepLead}>
                    Uma IA olha as fotos e sugere estado, categoria, materiais e peso. Você confere e
                    ajusta no próximo passo.
                  </p>
                </div>

                {isAnalyzing && (
                  <div className="py-6" role="status" aria-live="polite">
                    {/* A mesma "leitura" da foto usada na revisão: uma faixa passando pela imagem */}
                    <div className="relative w-full max-w-sm aspect-[4/3] rounded-lg overflow-hidden bg-slate-200 dark:bg-slate-800">
                      {photos[0] && <img src={photos[0]} alt="" className="w-full h-full object-cover" />}
                      <motion.span
                        aria-hidden
                        className="absolute inset-x-0 h-14 bg-gradient-to-b from-transparent via-lime-300/60 to-transparent motion-reduce:hidden"
                        animate={{ top: ["-20%", "100%"] }}
                        transition={{ duration: 1.3, repeat: Infinity, ease: "easeInOut" }}
                      />
                      {photos.length > 1 && (
                        <span className="absolute bottom-2 right-2 flex -space-x-3">
                          {photos.slice(1, 4).map((src, i) => (
                            <img key={i} src={src} alt="" className="w-10 h-10 rounded-md object-cover ring-2 ring-white" />
                          ))}
                        </span>
                      )}
                    </div>
                    <p className="mt-4 font-semibold text-slate-900 dark:text-slate-100">
                      A IA está olhando {photos.length === 1 ? "a foto" : `as ${photos.length} fotos`}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Estado, categoria, materiais e peso. Leva uns segundos.
                    </p>
                  </div>
                )}

                {aiReport && !isAnalyzing && (
                  <div className="relative rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-5 sm:px-6 pt-12 pb-5 mt-10">
                    <ConditionTag condition={aiReport.condition} size="lg" className="absolute -top-6 left-4" />
                    <p className="text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
                      {aiReport.justification}
                    </p>
                    <dl className="mt-4 grid sm:grid-cols-2 gap-x-8">
                      <ReportRow label="Categoria" value={aiReport.suggestedCategory} />
                      <ReportRow
                        label="Tamanho"
                        value={
                          { pequeno: "Pequeno", medio: "Médio", grande: "Grande" }[aiReport.estimatedSize] ??
                          aiReport.estimatedSize
                        }
                      />
                      <ReportRow label="Peso" value={`cerca de ${aiReport.estimatedWeightKg} kg`} />
                      <ReportRow label="Confiança" value={`${aiReport.confidence}%`} />
                      {aiReport.provider && <ReportRow label="Analisado por" value={aiReport.provider} />}
                      <div className="sm:col-span-2">
                        <ReportRow
                          label="Materiais"
                          value={aiReport.predominantMaterials?.join(", ") || "Mistos"}
                        />
                      </div>
                    </dl>
                    <button
                      type="button"
                      onClick={handleAnalyzeWithAI}
                      className="mt-4 text-sm font-medium text-reusa-700 dark:text-reusa-300 underline underline-offset-4"
                    >
                      Analisar de novo
                    </button>
                  </div>
                )}

                {aiError && !isAnalyzing && (
                  <div className="rounded-lg border border-kraft-400 bg-kraft-100 dark:bg-kraft-900/30 dark:border-kraft-600 p-4" role="alert">
                    <p className="flex items-start gap-2 text-[15px] font-semibold text-kraft-900 dark:text-kraft-100">
                      <AlertTriangle className="w-5 h-5 mt-0.5 shrink-0" />
                      {AI_ERROR_TEXT[aiError]}
                    </p>
                    <p className="mt-1 text-sm text-kraft-900/80 dark:text-kraft-100/80">
                      Você pode escolher o estado do objeto no próximo passo e publicar normalmente.
                    </p>
                    {aiError === "sem_chave" && process.env.NODE_ENV === "development" && (
                      <p className="mt-3 text-xs leading-relaxed text-kraft-900/80 dark:text-kraft-100/80">
                        Para ativar: crie uma chave grátis em aistudio.google.com/apikey, coloque{" "}
                        <code className="font-mono">GEMINI_API_KEY=sua-chave</code> no arquivo{" "}
                        <code className="font-mono">.env.local</code> e reinicie o servidor. (Este aviso só aparece em desenvolvimento.)
                      </p>
                    )}
                    <div className="mt-4 flex flex-wrap gap-2">
                      {aiError !== "sem_chave" && (
                        <Button type="button" variant="outline" onClick={handleAnalyzeWithAI}>
                          Tentar de novo
                        </Button>
                      )}
                      <Button type="button" onClick={() => setCurrentStep(3)}>
                        Escolher o estado eu mesmo
                      </Button>
                    </div>
                  </div>
                )}

                {!aiReport && !isAnalyzing && !aiError && (
                  <div className="py-6">
                    <p className="text-[15px] text-slate-700 dark:text-slate-300">
                      {photos.length === 0
                        ? "Adicione pelo menos uma foto no passo anterior para gerar o laudo."
                        : `Pronto para analisar ${photos.length} ${photos.length === 1 ? "foto" : "fotos"}.`}
                    </p>
                    <Button
                      type="button"
                      onClick={handleAnalyzeWithAI}
                      disabled={photos.length === 0}
                      className="mt-4"
                    >
                      Gerar laudo
                    </Button>
                  </div>
                )}
              </section>
            )}

            {currentStep === 3 && (
              <section className="space-y-6">
                <div>
                  <h2 className={stepTitle}>O laudo está certo?</h2>
                  <p className={stepLead}>
                    Se a foto enganou (sombra, reflexo, ângulo ruim), peça uma revisão. A IA olha as fotos
                    de novo junto com o que você explicar, e a resposta sai na hora.
                  </p>
                </div>

                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">Estado no laudo</p>
                  <ConditionTag condition={condition} size="lg" />
                </div>

                {hasRequestedReview ? (
                  <div className="p-4 rounded-lg bg-lime-100 dark:bg-lime-950/60 text-lime-950 dark:text-lime-100 space-y-2">
                    <p className="text-[15px] font-semibold">
                      Revisão pedida: você acha que está {requestedCondition.toLowerCase()}.
                    </p>
                    <p className="text-sm leading-relaxed">
                      Ao publicar, a IA revisa as fotos
                      {reviewPhotos.length > 0 ? ` (com as ${reviewPhotos.length} que você anexou)` : ""} e o
                      resultado aparece em Revisões.
                    </p>
                    {reviewReason && (
                      <blockquote className="pl-3 border-l-2 border-lime-700/40 text-sm">
                        {reviewReason}
                      </blockquote>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" onClick={() => setCurrentStep(4)}>
                      Está certo, continuar
                    </Button>
                    <Button type="button" variant="outline" onClick={() => setIsReviewModalOpen(true)}>
                      Não concordo, pedir revisão
                    </Button>
                  </div>
                )}
              </section>
            )}

            {currentStep === 4 && (
              <section className="space-y-5">
                <div>
                  <h2 className={stepTitle}>Detalhes</h2>
                  <p className={stepLead}>
                    As medidas ajudam quem se interessa a saber se passa pela porta e cabe no carro.
                  </p>
                </div>

                <div>
                  <label htmlFor="a-title" className={labelCls}>Título</label>
                  <Input
                    id="a-title"
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      setTitleTouched(true);
                    }}
                    placeholder="Sofá 3 lugares de suede cinza"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="a-cat" className={labelCls}>Categoria</label>
                    <select
                      id="a-cat"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as ItemCategory)}
                      className={`${fieldCls} cursor-pointer`}
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="a-type" className={labelCls}>O que é</label>
                    <Input
                      id="a-type"
                      value={itemType}
                      onChange={(e) => setItemType(e.target.value)}
                      placeholder="Sofá retrátil"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="a-desc" className={labelCls}>Descrição</label>
                  <textarea
                    id="a-desc"
                    rows={4}
                    value={description}
                    onChange={(e) => {
                      setDescription(e.target.value);
                      setDescTouched(true);
                    }}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-[15px] leading-relaxed"
                    placeholder="Há quanto tempo tem, por que está doando, algum defeito que a foto não mostra."
                  />
                </div>

                <fieldset className="pt-5 border-t border-slate-300 dark:border-slate-700">
                  <legend className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-3">
                    Medidas e peso
                  </legend>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label htmlFor="a-h" className={labelCls}>Altura (cm)</label>
                      <Input id="a-h" type="number" inputMode="numeric" value={heightCm} onChange={(e) => setHeightCm(Number(e.target.value))} />
                    </div>
                    <div>
                      <label htmlFor="a-w" className={labelCls}>Largura (cm)</label>
                      <Input id="a-w" type="number" inputMode="numeric" value={widthCm} onChange={(e) => setWidthCm(Number(e.target.value))} />
                    </div>
                    <div>
                      <label htmlFor="a-d" className={labelCls}>Fundo (cm)</label>
                      <Input id="a-d" type="number" inputMode="numeric" value={depthCm} onChange={(e) => setDepthCm(Number(e.target.value))} />
                    </div>
                    <div>
                      <label htmlFor="a-kg" className={labelCls}>Peso (kg)</label>
                      <Input id="a-kg" type="number" inputMode="numeric" value={weightKg} onChange={(e) => setWeightKg(Number(e.target.value))} />
                    </div>
                    <div>
                      <label htmlFor="a-qty" className={labelCls}>Quantidade</label>
                      <Input id="a-qty" type="number" inputMode="numeric" min={1} value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} />
                    </div>
                  </div>
                  <label className="mt-4 flex items-start gap-2 text-sm text-slate-800 dark:text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={needsDisassembly}
                      onChange={(e) => setNeedsDisassembly(e.target.checked)}
                      className="mt-0.5 w-4 h-4 accent-reusa-700"
                    />
                    <span>Precisa desmontar para passar pela porta ou caber no transporte</span>
                  </label>
                </fieldset>
              </section>
            )}

            {currentStep === 5 && (
              <section className="space-y-6">
                <div>
                  <h2 className={stepTitle}>Para quem vai?</h2>
                  <p className={stepLead}>
                    Qualquer pessoa da região pode pedir, ou você escolhe uma instituição que vem
                    buscar.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Destino">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={destinationType === "marketplace"}
                    onClick={() => setDestinationType("marketplace")}
                    className={choice(destinationType === "marketplace")}
                  >
                    <Users className="w-5 h-5 text-slate-700 dark:text-slate-300" />
                    <span className="mt-3 block text-[15px] font-semibold text-slate-900 dark:text-slate-100">
                      Para moradores
                    </span>
                    <span className="block text-sm text-slate-600 dark:text-slate-400">
                      Aparece no Explorar e você escolhe quem leva.
                    </span>
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={destinationType === "institution"}
                    onClick={() => setDestinationType("institution")}
                    className={choice(destinationType === "institution")}
                  >
                    <Building2 className="w-5 h-5 text-slate-700 dark:text-slate-300" />
                    <span className="mt-3 block text-[15px] font-semibold text-slate-900 dark:text-slate-100">
                      Para uma instituição
                    </span>
                    <span className="block text-sm text-slate-600 dark:text-slate-400">
                      ONGs, cooperativas e brechós solidários com coleta agendada.
                    </span>
                  </button>
                </div>

                {destinationType === "institution" && (
                  <div className="space-y-5 pt-5 border-t border-slate-300 dark:border-slate-700">
                    <fieldset>
                      <legend className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-3">
                        Instituição
                      </legend>
                      <div className="space-y-2">
                        {institutions.map((inst) => {
                          const isSelected = selectedInstitutionId === inst.id;
                          return (
                            <label key={inst.id} className={`flex gap-3 ${choice(isSelected)}`}>
                              <input
                                type="radio"
                                name="institution"
                                checked={isSelected}
                                onChange={() => setSelectedInstitutionId(inst.id)}
                                className="mt-1 w-4 h-4 accent-reusa-700 shrink-0"
                              />
                              <span className="min-w-0">
                                <span className="block text-[15px] font-semibold text-slate-900 dark:text-slate-100">
                                  {inst.name}
                                </span>
                                <span className="block text-sm text-slate-600 dark:text-slate-400">
                                  {inst.type}, {inst.neighborhood}
                                </span>
                                <span className="block mt-1 text-sm text-slate-700 dark:text-slate-300 line-clamp-2">
                                  {inst.description}
                                </span>
                                <span className="block mt-1 text-xs text-slate-500 dark:text-slate-400">
                                  Aceita: {inst.acceptedCategories.join(", ").toLowerCase()}
                                </span>
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="a-inst-date" className={labelCls}>Dia da coleta</label>
                        <input
                          id="a-inst-date"
                          type="date"
                          value={institutionCollectionDate}
                          onChange={(e) => setInstitutionCollectionDate(e.target.value)}
                          min={new Date().toISOString().split("T")[0]}
                          className={fieldCls}
                        />
                      </div>
                      <div>
                        <label htmlFor="a-inst-time" className={labelCls}>Horário</label>
                        <select
                          id="a-inst-time"
                          value={institutionTimeWindow}
                          onChange={(e) => setInstitutionTimeWindow(e.target.value)}
                          className={fieldCls}
                        >
                          <option value="09:00 às 12:00">Manhã, 9h às 12h</option>
                          <option value="14:00 às 17:00">Tarde, 14h às 17h</option>
                          <option value="10:00 às 16:00">Horário comercial, 10h às 16h</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}
              </section>
            )}

            {currentStep === 6 && (
              <section className="space-y-6">
                <div>
                  <h2 className={stepTitle}>Como vai ser a retirada</h2>
                  <p className={stepLead}>
                    Só o bairro aparece no anúncio. O endereço completo vai para quem você aceitar.
                  </p>
                </div>

                <fieldset>
                  <legend className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-3">
                    Aceita
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {[
                      { id: "both", label: "Retirada ou frete" },
                      { id: "pickup", label: "Só retirada" },
                      { id: "delivery", label: "Só frete" },
                    ].map((log) => (
                      <label key={log.id} className={`flex items-center gap-2.5 ${choice(logisticsType === log.id)}`}>
                        <input
                          type="radio"
                          name="logistics"
                          checked={logisticsType === log.id}
                          onChange={() => setLogisticsType(log.id as "both" | "pickup" | "delivery")}
                          className="w-4 h-4 accent-reusa-700"
                        />
                        <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                          {log.label}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="a-bairro" className={labelCls}>Bairro</label>
                    <Input id="a-bairro" value={neighborhood} onChange={(e) => setNeighborhood(e.target.value)} />
                  </div>
                  <div>
                    <label htmlFor="a-city" className={labelCls}>Cidade</label>
                    <Input id="a-city" value={`${city}, ${state}`} disabled />
                  </div>
                </div>

                <div>
                  <label htmlFor="a-times" className={labelCls}>Quando dá para buscar</label>
                  <Input
                    id="a-times"
                    value={availableTimes}
                    onChange={(e) => setAvailableTimes(e.target.value)}
                    placeholder="Dias úteis depois das 18h, sábado o dia todo"
                  />
                </div>

                <div className="pt-5 border-t border-slate-300 dark:border-slate-700">
                  <p className="text-sm text-slate-600 dark:text-slate-400">Vai ser publicado assim:</p>
                  <div className="mt-3 flex items-start gap-4">
                    {photos[0] && (
                      <div className="relative shrink-0">
                        <img src={photos[0]} alt="" className="w-28 h-20 rounded-md object-cover" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">{title}</p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {condition}, {neighborhood}
                      </p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {destinationType === "institution"
                          ? `Para ${institutions.find((i) => i.id === selectedInstitutionId)?.name ?? "instituição"}`
                          : "Para moradores"}
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            )}
          </motion.div>
        </AnimatePresence>

        {publishError && (
          <p role="alert" className="mt-8 text-sm text-rose-700 dark:text-rose-400">
            {publishError}
          </p>
        )}
        <div className="mt-10 pt-5 border-t border-slate-300 dark:border-slate-700 flex items-center justify-between gap-3">
          {currentStep > 1 ? (
            <Button type="button" variant="ghost" onClick={() => setCurrentStep(currentStep - 1)}>
              <ArrowLeft className="w-4 h-4" />
              <span>Voltar</span>
            </Button>
          ) : (
            <span />
          )}

          {currentStep < 6 ? (
            <Button
              type="button"
              onClick={() => {
                if (currentStep === 4 && detailsError()) {
                  setPublishError(detailsError());
                  return;
                }
                if (currentStep === 1 && !aiReport && photos.length > 0) {
                  handleAnalyzeWithAI();
                }
                setCurrentStep(currentStep + 1);
              }}
              disabled={currentStep === 1 && photos.length === 0}
              className="px-6"
            >
              Continuar
            </Button>
          ) : (
            <Button type="button" isLoading={isPublishing} onClick={handlePublish} className="px-6">
              {publishPhase === "revisando" ? "IA revisando as fotos" : publishPhase === "salvando" ? "Publicando" : "Publicar anúncio"}
            </Button>
          )}
        </div>
      </div>

      <Modal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        title="Pedir revisão"
        description="A IA olha as fotos de novo junto com o que você escrever. A resposta sai quando você publicar."
      >
        <div className="space-y-4">
          <div>
            <label htmlFor="r-cond" className={labelCls}>Na sua opinião, o estado é</label>
            <select
              id="r-cond"
              value={requestedCondition}
              onChange={(e) => setRequestedCondition(e.target.value as ConditionState)}
              className={`${fieldCls} cursor-pointer`}
            >
              <option value="Novo">Novo, sem uso</option>
              <option value="Seminovo">Seminovo, sem marcas</option>
              <option value="Bom">Bom, marcas normais de uso</option>
              <option value="Usado com marcas">Usado com marcas</option>
              <option value="Precisa de reparo">Precisa de reparo</option>
            </select>
          </div>

          <div>
            <label htmlFor="r-reason" className={labelCls}>O que a foto não mostrou</label>
            <textarea
              id="r-reason"
              rows={4}
              required
              value={reviewReason}
              onChange={(e) => setReviewReason(e.target.value)}
              placeholder="A mancha na lateral é sombra. O tecido está inteiro, sem rasgos."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-[15px]"
            />
          </div>

          <div>
            <p className={labelCls}>Fotos que mostram melhor (opcional)</p>
            <div className="flex flex-wrap gap-2">
              {reviewPhotos.map((src, i) => (
                <span key={i} className="relative">
                  <img src={src} alt={`Foto extra ${i + 1}`} className="w-20 h-20 rounded-md object-cover" />
                  <button
                    type="button"
                    onClick={() => setReviewPhotos(reviewPhotos.filter((_, j) => j !== i))}
                    aria-label={`Remover foto extra ${i + 1}`}
                    className="absolute -top-1.5 -right-1.5 w-6 h-6 grid place-items-center rounded-full bg-slate-900 text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
              {reviewPhotos.length < 4 && (
                <label
                  className="w-20 h-20 rounded-md border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-reusa-600 grid place-items-center cursor-pointer text-slate-500"
                  title="Adicionar foto"
                >
                  <ImagePlus className="w-5 h-5" />
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="sr-only"
                    onChange={(e) => {
                      addReviewFiles(Array.from(e.target.files ?? []));
                      e.target.value = "";
                    }}
                  />
                </label>
              )}
            </div>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              Um close do detalhe que a foto enganou.
              <span className="hidden sm:inline"> Pode arrastar para a tela ou colar com Ctrl+V.</span>
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setIsReviewModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="button" onClick={handleConfirmReview} disabled={!reviewReason.trim()}>
              Pedir revisão
            </Button>
          </div>
        </div>
      </Modal>
      </div>
    </div>
  );
}
