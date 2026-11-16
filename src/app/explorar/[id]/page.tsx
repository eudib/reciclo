"use client";

import React, { useState, useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BadgeCheck } from "lucide-react";
import { isVerified } from "@/lib/verification";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Truck,
  MessageSquare,
  Share2,
  Heart,
  ChevronLeft,
  ChevronRight,
  Check,
} from "lucide-react";
import { getListingById, getOrCreateConversation, getUserById } from "@/lib/db/storage";
import { Listing, User } from "@/lib/db/types";
import { useAuthStore } from "@/lib/auth/auth-store";
import { STATUS_TOKENS } from "@/lib/tokens";
import { Button } from "@/components/ui/Button";
import { ConditionTag } from "@/components/ui/ConditionTag";
import { PickupModal } from "@/components/modals/PickupModal";
import { ShippingQuoteModal } from "@/components/modals/ShippingQuoteModal";
import { cn, formatDistance, formatDate } from "@/lib/utils";

const SIZE_LABEL: Record<string, string> = {
  pequeno: "Pequeno",
  medio: "Médio",
  grande: "Grande",
};

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline gap-3 py-2.5">
      <dt className="text-sm text-slate-600 dark:text-slate-400 shrink-0">{label}</dt>
      <span aria-hidden className="flex-1 min-w-4 border-b border-dotted border-slate-400 dark:border-slate-600 translate-y-[-4px]" />
      <dd className="min-w-0 text-sm font-semibold text-slate-900 dark:text-slate-100 text-right sm:whitespace-nowrap">
        {children}
      </dd>
    </div>
  );
}

const SAVED_KEY = "reciclo_salvos";

export default function ListingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const id = params?.id as string;

  const [listing, setListing] = useState<Listing | null>(null);
  const [owner, setOwner] = useState<User | null>(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  // Sentido da troca de foto: 1 avança, -1 volta. A foto entra pelo lado certo.
  const [photoDirection, setPhotoDirection] = useState(1);
  const reduceMotion = useReducedMotion();
  const [isPickupModalOpen, setIsPickupModalOpen] = useState(false);
  const [isShippingModalOpen, setIsShippingModalOpen] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isChatStarting, setIsChatStarting] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (id) {
      getListingById(id).then((data) => {
        if (data) {
          setListing(data);
          getUserById(data.ownerId).then((o) => setOwner(o));
          try {
            const saved: string[] = JSON.parse(localStorage.getItem(SAVED_KEY) || "[]");
            setIsLiked(saved.includes(data.id));
          } catch {}
        } else {
          setNotFound(true);
        }
      });
    }
  }, [id]);

  if (notFound) {
    return (
      <div className="py-24 max-w-sm">
        <h1 className="text-4xl font-extrabold text-slate-950 dark:text-white">Esse anúncio saiu do ar</h1>
        <p className="mt-2 text-[15px] text-slate-600 dark:text-slate-400">
          Talvez o objeto já tenha encontrado um dono. Tem mais coisa esperando perto de você.
        </p>
        <Link
          href="/explorar"
          className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-reusa-700 dark:text-reusa-300 underline underline-offset-4"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar para o Explorar
        </Link>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 max-w-[1600px] mx-auto pt-14 animate-pulse" aria-busy="true">
        <div className="lg:col-span-7 aspect-[4/3] rounded-lg bg-slate-200 dark:bg-slate-800" />
        <div className="lg:col-span-5 space-y-4">
          <div className="h-12 w-4/5 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 w-1/2 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-24 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-12 rounded-lg bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>
    );
  }

  const isOwner = user?.id === listing.ownerId;
  const canRequest = listing.status === "disponivel";
  const status = STATUS_TOKENS[listing.status];
  const report = listing.aiReport;

  const handleStartChat = async () => {
    if (!user) {
      router.push("/login");
      return;
    }
    setIsChatStarting(true);
    try {
      const conv = await getOrCreateConversation(listing, user);
      router.push(`/conversas/${conv.id}`);
    } catch (err) {
      console.error(err);
      setIsChatStarting(false);
    }
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const photoCount = listing.photos.length;
  const goToPhoto = (idx: number, dir: number) => {
    setPhotoDirection(dir);
    setActivePhotoIndex((idx + photoCount) % photoCount);
  };
  const nextPhoto = () => goToPhoto(activePhotoIndex + 1, 1);
  const prevPhoto = () => goToPhoto(activePhotoIndex - 1, -1);

  const toggleSaved = () => {
    const next = !isLiked;
    setIsLiked(next);
    try {
      const saved: string[] = JSON.parse(localStorage.getItem(SAVED_KEY) || "[]");
      const list = next ? [...saved.filter((id) => id !== listing.id), listing.id] : saved.filter((id) => id !== listing.id);
      localStorage.setItem(SAVED_KEY, JSON.stringify(list));
    } catch {}
  };

  return (
    <div className="max-w-[1600px] mx-auto">
      <div className="hidden sm:flex items-center justify-between mb-6">
        {/* No celular o voltar fica na barra do topo e salvar/compartilhar ficam sobre a foto */}
        <Link
          href="/explorar"
          className="hidden sm:inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Explorar</span>
        </Link>

        <div className="flex items-center gap-1">
          <button
            onClick={toggleSaved}
            aria-pressed={isLiked}
            className={cn(
              "press inline-flex items-center gap-1.5 px-3 h-10 sm:h-9 rounded-full sm:rounded-md text-sm transition-colors",
              isLiked
                ? "text-rose-700 dark:text-rose-300"
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800"
            )}
          >
            <motion.span
              key={isLiked ? "on" : "off"}
              initial={isLiked && !reduceMotion ? { scale: 0.3 } : false}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 520, damping: 14 }}
              className="inline-flex"
            >
              <Heart className={cn("w-4 h-4", isLiked && "fill-current")} />
            </motion.span>
            <span>{isLiked ? "Salvo" : "Salvar"}</span>
          </button>
          <button
            onClick={handleShare}
            className="press inline-flex items-center gap-1.5 px-3 h-10 sm:h-9 rounded-full sm:rounded-md text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
          >
            {copiedLink ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
            <span aria-live="polite">{copiedLink ? "Link copiado" : "Compartilhar"}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-6 sm:gap-y-10 items-start">
        {/* Fotos e laudo */}
        {/* No celular esta coluna se desfaz para o laudo vir depois do título e das ações */}
        <div className="contents lg:block lg:col-span-7 lg:space-y-12">
          <div className="order-1 lg:order-none min-w-0">
            <div
              className="relative -mx-4 sm:mx-0 rounded-none sm:rounded-lg bg-slate-200 dark:bg-slate-800 overflow-hidden aspect-square sm:aspect-[4/3] focus-visible:outline-offset-4"
              tabIndex={photoCount > 1 ? 0 : -1}
              aria-label="Fotos do anúncio. Use as setas do teclado para trocar."
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") nextPhoto();
                if (e.key === "ArrowLeft") prevPhoto();
              }}
            >
              <AnimatePresence initial={false} custom={photoDirection}>
                <motion.img
                  key={activePhotoIndex}
                  src={listing.photos[activePhotoIndex]}
                  alt={`${listing.title}, foto ${activePhotoIndex + 1} de ${photoCount}`}
                  custom={photoDirection}
                  variants={{
                    enter: (d: number) => ({ x: reduceMotion ? 0 : `${d * 14}%`, opacity: 0 }),
                    center: { x: 0, opacity: 1 },
                    exit: (d: number) => ({ x: reduceMotion ? 0 : `${d * -14}%`, opacity: 0 }),
                  }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                  drag={photoCount > 1 ? "x" : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.25}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -60) nextPhoto();
                    else if (info.offset.x > 60) prevPhoto();
                  }}
                  draggable={false}
                  className="absolute inset-0 w-full h-full object-cover cursor-grab active:cursor-grabbing select-none"
                />
              </AnimatePresence>

              <div className="sm:hidden absolute z-10 top-3 right-3 flex gap-2">
                <button
                  onClick={toggleSaved}
                  aria-pressed={isLiked}
                  aria-label={isLiked ? "Salvo" : "Salvar"}
                  className={cn(
                    "press w-10 h-10 grid place-items-center rounded-full bg-slate-950/40 backdrop-blur-md",
                    isLiked ? "text-rose-300" : "text-white"
                  )}
                >
                  <Heart className={cn("w-5 h-5", isLiked && "fill-current")} />
                </button>
                <button
                  onClick={handleShare}
                  aria-label={copiedLink ? "Link copiado" : "Compartilhar"}
                  className="press w-10 h-10 grid place-items-center rounded-full bg-slate-950/40 backdrop-blur-md text-white"
                >
                  {copiedLink ? <Check className="w-5 h-5" /> : <Share2 className="w-5 h-5" />}
                </button>
              </div>

              {photoCount > 1 && (
                <>
                  <button
                    onClick={prevPhoto}
                    aria-label="Foto anterior"
                    className="hidden sm:block absolute z-10 left-3 top-1/2 -translate-y-1/2 p-2 rounded-md bg-white/90 text-slate-900 hover:bg-white active:scale-95 transition-transform"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={nextPhoto}
                    aria-label="Próxima foto"
                    className="hidden sm:block absolute z-10 right-3 top-1/2 -translate-y-1/2 p-2 rounded-md bg-white/90 text-slate-900 hover:bg-white active:scale-95 transition-transform"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <span className="hidden sm:block absolute z-10 bottom-3 right-3 px-2 py-0.5 rounded bg-slate-950/75 text-white text-xs tabular">
                    {activePhotoIndex + 1} de {photoCount}
                  </span>
                  {/* Celular: arrasta a foto para o lado; os pontos mostram onde está */}
                  <span
                    className="sm:hidden absolute z-10 bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 px-2.5 py-1.5 rounded-full bg-slate-950/35 backdrop-blur-md"
                    aria-label={`Foto ${activePhotoIndex + 1} de ${photoCount}`}
                  >
                    {listing.photos.map((_, idx) => (
                      <span
                        key={idx}
                        className={cn(
                          "w-1.5 h-1.5 rounded-full transition-colors",
                          idx === activePhotoIndex ? "bg-white" : "bg-white/45"
                        )}
                      />
                    ))}
                  </span>
                </>
              )}
            </div>

            {photoCount > 1 && (
              <div className="hidden sm:flex gap-2 mt-3 overflow-x-auto pb-1">
                {listing.photos.map((url, idx) => (
                  <button
                    key={idx}
                    onClick={() => goToPhoto(idx, idx > activePhotoIndex ? 1 : -1)}
                    aria-label={`Ver foto ${idx + 1}`}
                    aria-current={idx === activePhotoIndex}
                    className={cn(
                      "w-20 h-16 rounded-md overflow-hidden shrink-0 ring-offset-2 ring-offset-background transition-opacity",
                      idx === activePhotoIndex
                        ? "ring-2 ring-slate-900 dark:ring-slate-100"
                        : "opacity-60 hover:opacity-100"
                    )}
                  >
                    <img src={url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Laudo: a etiqueta pendurada na ficha */}
          <section
            aria-labelledby="laudo-titulo"
            className="order-3 lg:order-none min-w-0 mt-4 lg:mt-0 relative rounded-2xl sm:rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-5 sm:px-7 pt-12 pb-6"
          >
            <ConditionTag
              condition={listing.condition}
              size="lg"
              className="absolute -top-6 left-4 sm:left-6"
            />
            <h2 id="laudo-titulo" className="text-3xl font-extrabold text-slate-950 dark:text-white">
              Laudo de conservação
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300 max-w-prose">
              {report?.justification ||
                "Estrutura íntegra, com sinais compatíveis com uso doméstico cuidadoso."}
            </p>

            <dl className="mt-5 grid sm:grid-cols-2 gap-x-8">
              <Row label="Tamanho">
                {SIZE_LABEL[report?.estimatedSize ?? "medio"] ?? "Médio"}
              </Row>
              <Row label="Peso">cerca de {listing.weightKg} kg</Row>
              <Row label="Medidas (A × L × P)">
                <span className="tabular">
                  {listing.dimensions.heightCm} × {listing.dimensions.widthCm} ×{" "}
                  {listing.dimensions.depthCm} cm
                </span>
              </Row>
              <Row label="Precisa desmontar">{listing.needsDisassembly ? "Sim" : "Não"}</Row>
              <div className="sm:col-span-2">
                <Row label="Materiais">
                  {report?.predominantMaterials?.join(", ") || "Mistos"}
                </Row>
              </div>
            </dl>

            {report && (
              <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                {report.confidence > 0 &&
                  `Avaliado por foto com ${report.provider ?? "IA"}, ${report.confidence}% de confiança. `}
                Confira pessoalmente antes de buscar.
              </p>
            )}
          </section>
        </div>

        {/* Detalhes e ações */}
        <div className="order-2 lg:order-none min-w-0 lg:col-span-5 lg:sticky lg:top-8">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {listing.category}, {listing.itemType.toLowerCase()}
          </p>
          <h1 className="mt-1 text-[34px] sm:text-5xl font-extrabold leading-[0.95] text-slate-950 dark:text-white">
            {listing.title}
          </h1>

          <p className="mt-4 flex items-center gap-2 text-sm">
            <span className={cn("w-2 h-2 rounded-full", status?.dot)} aria-hidden />
            <span className="font-medium text-slate-900 dark:text-slate-100">
              {status?.label ?? "Disponível"}
            </span>
            <span className="text-slate-500 dark:text-slate-400">desde {formatDate(listing.createdAt)}</span>
          </p>

          <p className="mt-6 text-[15px] leading-relaxed text-slate-800 dark:text-slate-200 max-w-prose">
            {listing.description}
          </p>

          <div className="mt-6 py-4 border-y border-slate-300 dark:border-slate-700 text-sm space-y-1.5">
            <p className="text-slate-900 dark:text-slate-100">
              <span className="font-semibold">{listing.neighborhood}</span>, {listing.city},{" "}
              a {formatDistance(listing.distanceKm ?? 2.5)} de você
            </p>
            {listing.availableTimes && (
              <p className="text-slate-600 dark:text-slate-400">
                Pode buscar: {listing.availableTimes}
              </p>
            )}
            <p className="text-slate-500 dark:text-slate-400 text-xs pt-1">
              O endereço completo aparece depois que quem doa aceitar seu pedido.
            </p>
          </div>

          <div className={cn("mt-6 space-y-2", !isOwner && "hidden sm:block")}>
            {!isOwner ? (
              <>
                <Button size="lg" onClick={() => setIsPickupModalOpen(true)} disabled={!canRequest} className="w-full">
                  {canRequest ? "Quero, vou buscar" : status?.label}
                </Button>
                {canRequest && (
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => setIsShippingModalOpen(true)}
                    className="w-full"
                  >
                    <Truck className="w-4 h-4" />
                    <span>Receber em casa com frete</span>
                  </Button>
                )}
                <Button
                  variant="ghost"
                  onClick={handleStartChat}
                  isLoading={isChatStarting}
                  className="w-full"
                >
                  {!isChatStarting && <MessageSquare className="w-4 h-4" />}
                  <span>Mandar mensagem para {listing.ownerName.split(" ")[0]}</span>
                </Button>
              </>
            ) : (
              <div className="p-4 rounded-lg bg-lime-100 dark:bg-lime-950/60 text-lime-950 dark:text-lime-100">
                <p className="text-sm font-medium">Este anúncio é seu.</p>
                <Link
                  href="/meus-anuncios"
                  className="mt-1 inline-block text-sm font-semibold underline underline-offset-4"
                >
                  Ver interessados e editar
                </Link>
                <Link
                  href={`/revisoes?anuncio=${listing.id}`}
                  className="mt-1 block text-sm underline underline-offset-4"
                >
                  Discorda do estado? Pedir revisão
                </Link>
              </div>
            )}
          </div>

          {owner && (
            <Link
              href={`/usuarios/${owner.id}`}
              className="group mt-8 flex items-center gap-3 -mx-3 px-3 py-2.5 rounded-lg hover:bg-white dark:hover:bg-slate-900 transition-colors"
            >
              <img src={owner.avatar} alt="" className="w-11 h-11 rounded-full object-cover" />
              <div className="flex-1 min-w-0">
                <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:underline underline-offset-4">
                  {owner.name}
                  {isVerified(owner) && (
                    <BadgeCheck className="w-4 h-4 text-reusa-700 dark:text-reusa-300" aria-label="Perfil verificado" />
                  )}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Nota {owner.rating} em {owner.reviewCount} avaliações,{" "}
                  {owner.donationsCompleted} doações desde{" "}
                  {new Date(owner.createdAt).getFullYear()}
                </p>
              </div>
              <span className="text-sm font-medium text-reusa-700 dark:text-reusa-300 whitespace-nowrap">
                Ver perfil
              </span>
            </Link>
          )}
        </div>
      </div>

      {/* Celular: as ações ficam ao alcance do polegar */}
      {!isOwner && (
        <div className="sm:hidden fixed inset-x-0 bottom-0 z-40 glass-bar shadow-[0_-0.5px_0_var(--hairline)] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleStartChat}
              disabled={isChatStarting}
              aria-label={`Mandar mensagem para ${listing.ownerName.split(" ")[0]}`}
              className="press shrink-0 w-[50px] h-[50px] grid place-items-center rounded-full bg-[var(--fill)] text-slate-800 dark:text-slate-100"
            >
              <MessageSquare className="w-[22px] h-[22px]" />
            </button>
            {canRequest && (
              <button
                type="button"
                onClick={() => setIsShippingModalOpen(true)}
                aria-label="Receber em casa com frete"
                className="press shrink-0 w-[50px] h-[50px] grid place-items-center rounded-full bg-[var(--fill)] text-slate-800 dark:text-slate-100"
              >
                <Truck className="w-[22px] h-[22px]" />
              </button>
            )}
            <Button size="lg" onClick={() => setIsPickupModalOpen(true)} disabled={!canRequest} className="flex-1 h-[50px] rounded-full text-base">
              {canRequest ? "Quero, vou buscar" : status?.label}
            </Button>
          </div>
        </div>
      )}

      <PickupModal
        isOpen={isPickupModalOpen}
        onClose={() => setIsPickupModalOpen(false)}
        listing={listing}
      />

      <ShippingQuoteModal
        isOpen={isShippingModalOpen}
        onClose={() => setIsShippingModalOpen(false)}
        listing={listing}
        onOrderCreated={() => getListingById(id).then((data) => data && setListing(data))}
      />
    </div>
  );
}
