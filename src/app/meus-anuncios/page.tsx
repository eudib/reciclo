"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, MessageSquare, Plus } from "lucide-react";
import { useAuthStore } from "@/lib/auth/auth-store";
import {
  getListings,
  getProposals,
  getInstitutions,
  updateProposalStatus,
  updateListing,
  getOrCreateConversation,
} from "@/lib/db/storage";
import { Listing, InterestProposal, Institution } from "@/lib/db/types";
import { INSTITUTION_TIMELINE_STEPS, STATUS_TOKENS } from "@/lib/tokens";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { formatDate } from "@/lib/utils";
import { AnimatePresence, motion } from "motion/react";

export default function MeusAnunciosPage() {
  const router = useRouter();
  const { user } = useAuthStore();

  const [activeTab, setActiveTab] = useState<"marketplace" | "institution">("marketplace");
  const [myListings, setMyListings] = useState<Listing[]>([]);
  const [allProposals, setAllProposals] = useState<InterestProposal[]>([]);
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modal de reagendamento de coleta institucional
  const [rescheduleItem, setRescheduleItem] = useState<Listing | null>(null);
  const [newDate, setNewDate] = useState("");
  const [newTimeWindow, setNewTimeWindow] = useState("14:00 às 17:00");

  const loadData = async () => {
    if (!user) return;
    setIsLoading(true);
    const [listingsData, proposalsData, instData] = await Promise.all([
      getListings(),
      getProposals(),
      getInstitutions(),
    ]);

    // Filtra apenas os anúncios do usuário logado
    const mine = listingsData.filter((l) => l.ownerId === user.id);
    setMyListings(mine);
    setAllProposals(proposalsData);
    setInstitutions(instData);
    setIsLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const marketplaceListings = myListings.filter(
    (item) => item.destinationType !== "institution"
  );
  const institutionListings = myListings.filter(
    (item) => item.destinationType === "institution"
  );

  const handleAcceptProposal = async (proposalId: string) => {
    await updateProposalStatus(proposalId, "aceito");
    await loadData();
  };

  const handleRejectProposal = async (proposalId: string) => {
    await updateProposalStatus(proposalId, "recusado");
    await loadData();
  };

  const handleOpenChatWithUser = async (listing: Listing, interestedUserId: string, interestedUserName: string, interestedUserAvatar: string) => {
    const fakeBuyer = {
      id: interestedUserId,
      name: interestedUserName,
      avatar: interestedUserAvatar,
    } as any;

    const conv = await getOrCreateConversation(listing, fakeBuyer);
    router.push(`/conversas/${conv.id}`);
  };

  const handleConfirmReschedule = async () => {
    if (!rescheduleItem) return;
    await updateListing(rescheduleItem.id, {
      institutionCollectionDate: newDate,
      institutionCollectionTimeWindow: newTimeWindow,
    });
    setRescheduleItem(null);
    await loadData();
  };

  const handleCancelCollection = async (itemId: string) => {
    if (confirm("Cancelar a coleta? A instituição será avisada.")) {
      await updateListing(itemId, {
        institutionStatus: "cancelado",
      });
      await loadData();
    }
  };

  if (!user) {
    return (
      <div className="py-24 text-center">
        <p className="text-slate-500 dark:text-slate-400">Faça login para visualizar seus anúncios.</p>
      </div>
    );
  }

  const tabs = [
    { id: "marketplace" as const, label: "Para moradores", count: marketplaceListings.length },
    { id: "institution" as const, label: "Para instituições", count: institutionListings.length },
  ];

  const selectCls =
    "w-full h-11 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm";

  return (
    <div>
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-5xl font-extrabold leading-[0.95] text-slate-950 dark:text-white">
            Meus anúncios
          </h1>
          <p className="mt-3 text-[15px] text-slate-600 dark:text-slate-400 max-w-lg">
            Aceite quem vai buscar, converse com interessados e acompanhe as coletas das
            instituições.
          </p>
        </div>
        <Link href="/anunciar" className="shrink-0">
          <Button>
            <Plus className="w-4 h-4" strokeWidth={2.5} />
            <span>Anunciar um objeto</span>
          </Button>
        </Link>
      </header>

      <div role="tablist" className="mt-8 flex gap-6 border-b border-slate-300 dark:border-slate-700">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`relative pb-3 text-[15px] transition-colors ${
                active
                  ? "text-slate-950 dark:text-white font-semibold"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              {tab.label} <span className="tabular text-slate-500 dark:text-slate-400 font-normal">{tab.count}</span>
              {active && (
                <motion.span
                  layoutId="meusAnunciosTab"
                  className="absolute left-0 right-0 -bottom-px h-[3px] bg-reusa-700 dark:bg-reusa-300"
                  transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                />
              )}
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <div className="py-8 space-y-10 animate-pulse" aria-busy="true">
          {[0, 1].map((i) => (
            <div key={i} className="flex gap-4">
              <div className="w-24 h-20 rounded-md bg-slate-200 dark:bg-slate-800" />
              <div className="flex-1 space-y-2 pt-1">
                <div className="h-7 w-3/5 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-4 w-1/3 rounded bg-slate-200 dark:bg-slate-800" />
              </div>
            </div>
          ))}
        </div>
      ) : activeTab === "marketplace" ? (
        marketplaceListings.length === 0 ? (
          <div className="py-12 max-w-md">
            <p className="text-[15px] text-slate-700 dark:text-slate-300">
              Nenhum anúncio para moradores ainda. Aquele objeto parado em casa pode ser útil para
              alguém a poucas quadras.
            </p>
            <Link href="/anunciar" className="inline-block mt-5">
              <Button>Anunciar um objeto</Button>
            </Link>
          </div>
        ) : (
          <div className="grid 2xl:grid-cols-2 2xl:gap-x-16 [&>section]:border-b [&>section]:border-slate-300 dark:[&>section]:border-slate-700">
            {marketplaceListings.map((item) => {
              const proposals = allProposals.filter((p) => p.listingId === item.id);
              const status = STATUS_TOKENS[item.status];
              const pending = proposals.filter((p) => p.status === "pendente").length;

              return (
                <section key={item.id} className="py-8" aria-labelledby={`anuncio-${item.id}`}>
                  <div className="flex items-start gap-4">
                    <img
                      src={item.photos[0]}
                      alt=""
                      className="w-24 h-20 rounded-md object-cover bg-slate-200 dark:bg-slate-800 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h2
                        id={`anuncio-${item.id}`}
                        className="text-2xl sm:text-3xl font-extrabold leading-tight text-slate-950 dark:text-white"
                      >
                        {item.title}
                      </h2>
                      <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-slate-600 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1.5 font-medium text-slate-900 dark:text-slate-100">
                          <span className={`w-2 h-2 rounded-full ${status?.dot}`} aria-hidden />
                          {status?.label}
                        </span>
                        <span>desde {formatDate(item.createdAt)}</span>
                      </p>
                      <span className="mt-1 flex flex-wrap gap-x-4">
                        <Link
                          href={`/explorar/${item.id}`}
                          className="text-sm text-reusa-700 dark:text-reusa-300 underline underline-offset-4"
                        >
                          Ver anúncio
                        </Link>
                        <Link
                          href={`/revisoes?anuncio=${item.id}`}
                          className="text-sm text-slate-600 dark:text-slate-400 underline underline-offset-4"
                        >
                          Pedir revisão do estado
                        </Link>
                      </span>
                    </div>
                  </div>

                  <h3 className="mt-6 text-base font-semibold text-slate-900 dark:text-slate-100">
                    {proposals.length === 0
                      ? "Ninguém pediu ainda"
                      : pending > 0
                      ? `${pending} ${pending === 1 ? "pedido esperando" : "pedidos esperando"} sua resposta`
                      : `${proposals.length} ${proposals.length === 1 ? "pedido" : "pedidos"}`}
                  </h3>
                  {proposals.length === 0 && (
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                      O anúncio está no Explorar. Os pedidos aparecem aqui.
                    </p>
                  )}

                  {proposals.length > 0 && (
                    <ul className="mt-3 space-y-3">
                      {proposals.map((prop) => (
                        <motion.li
                          key={prop.id}
                          layout
                          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                          className={`p-4 rounded-lg border transition-[background-color,border-color,opacity] duration-300 ${
                            prop.status === "aceito"
                              ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800"
                              : prop.status === "recusado"
                              ? "border-slate-200 dark:border-slate-800 opacity-60"
                              : "bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700"
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row gap-4 sm:items-start">
                            <div className="flex items-start gap-3 flex-1 min-w-0">
                              <Link href={`/usuarios/${prop.interestedUserId}`} className="shrink-0" aria-label={`Ver perfil de ${prop.interestedUserName}`}>
                                <img
                                  src={prop.interestedUserAvatar}
                                  alt=""
                                  className="w-10 h-10 rounded-full object-cover"
                                />
                              </Link>
                              <div className="min-w-0">
                                <Link
                                  href={`/usuarios/${prop.interestedUserId}`}
                                  className="text-[15px] font-semibold text-slate-900 dark:text-slate-100 hover:underline underline-offset-4"
                                >
                                  {prop.interestedUserName}
                                </Link>
                                <p className="text-sm text-slate-600 dark:text-slate-400">
                                  {prop.preferenceType === "pickup"
                                    ? "Vai buscar"
                                    : "Quer receber com frete"}
                                  , a {prop.interestedUserDistanceKm} km, nota {prop.interestedUserRating}
                                </p>
                                <p className="mt-2 text-[15px] leading-relaxed text-slate-800 dark:text-slate-200">
                                  {prop.message}
                                </p>
                                {prop.proposedDate && (
                                  <p className="mt-2 text-sm font-medium text-slate-900 dark:text-slate-100">
                                    {prop.proposedDate.split("-").reverse().join("/")}, {prop.proposedTimeWindow?.toLowerCase()}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0 sm:pt-1">
                              <AnimatePresence mode="popLayout" initial={false}>
                              {prop.status === "pendente" && (
                                <motion.div
                                  key="acoes"
                                  exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.12 } }}
                                  className="flex items-center gap-2"
                                >
                                  <Button size="sm" onClick={() => handleAcceptProposal(prop.id)}>
                                    Aceitar
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleRejectProposal(prop.id)}
                                  >
                                    Recusar
                                  </Button>
                                </motion.div>
                              )}
                              {prop.status === "aceito" && (
                                <motion.span
                                  key="aceito"
                                  initial={{ opacity: 0, scale: 0.6 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  transition={{ type: "spring", stiffness: 500, damping: 22 }}
                                  className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-800 dark:text-emerald-300"
                                >
                                  <Check className="w-4 h-4" strokeWidth={3} /> Aceito
                                </motion.span>
                              )}
                              {prop.status === "recusado" && (
                                <motion.span
                                  key="recusado"
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  className="text-sm text-slate-500 dark:text-slate-400"
                                >
                                  Recusado
                                </motion.span>
                              )}
                              </AnimatePresence>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  handleOpenChatWithUser(
                                    item,
                                    prop.interestedUserId,
                                    prop.interestedUserName,
                                    prop.interestedUserAvatar
                                  )
                                }
                              >
                                <MessageSquare className="w-4 h-4" />
                                <span>Mensagem</span>
                              </Button>
                            </div>
                          </div>
                        </motion.li>
                      ))}
                    </ul>
                  )}
                </section>
              );
            })}
          </div>
        )
      ) : institutionListings.length === 0 ? (
        <div className="py-12 max-w-md">
          <p className="text-[15px] text-slate-700 dark:text-slate-300">
            Nenhuma doação para instituição. Ao anunciar, escolha doar para uma ONG ou cooperativa e
            ela agenda a coleta com você.
          </p>
          <Link href="/anunciar" className="inline-block mt-5">
            <Button>Doar para uma instituição</Button>
          </Link>
        </div>
      ) : (
        <div className="divide-y divide-slate-300 dark:divide-slate-700">
          {institutionListings.map((item) => {
            const inst = institutions.find((i) => i.id === item.institutionId) || institutions[0];
            const currentStatus = item.institutionStatus || "coleta_agendada";
            const isCancelled = currentStatus === "cancelado";
            const stepsOrder = [
              "solicitacao_enviada",
              "aceita_pela_instituicao",
              "coleta_agendada",
              "coletado",
            ];
            const currentStepIndex = stepsOrder.indexOf(currentStatus);

            return (
              <section key={item.id} className="py-8" aria-labelledby={`doacao-${item.id}`}>
                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                  <img
                    src={item.photos[0]}
                    alt=""
                    className="w-24 h-20 rounded-md object-cover bg-slate-200 dark:bg-slate-800 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h2
                      id={`doacao-${item.id}`}
                      className="text-2xl sm:text-3xl font-extrabold leading-tight text-slate-950 dark:text-white"
                    >
                      {item.title}
                    </h2>
                    {inst && (
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                        Para <span className="font-medium text-slate-900 dark:text-slate-100">{inst.name}</span>{" "}
                        ({inst.type.toLowerCase()}), {inst.neighborhood}
                      </p>
                    )}
                  </div>
                  {!isCancelled && (
                    <div className="flex gap-2 shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setRescheduleItem(item);
                          setNewDate(item.institutionCollectionDate || "");
                        }}
                      >
                        Mudar data
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCancelCollection(item.id)}
                        className="text-rose-700 hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-950/40"
                      >
                        Cancelar coleta
                      </Button>
                    </div>
                  )}
                </div>

                {isCancelled ? (
                  <p className="mt-6 text-sm font-medium text-slate-600 dark:text-slate-400">
                    Coleta cancelada.
                  </p>
                ) : (
                  <>
                    <p className="mt-6 text-lg">
                      <span className="text-slate-600 dark:text-slate-400">
                        {item.institutionCollectionDate ? "Coleta em " : "Coleta "}
                      </span>
                      <span className="font-semibold text-slate-950 dark:text-white">
                        {item.institutionCollectionDate
                          ? item.institutionCollectionDate.split("-").reverse().join("/")
                          : "a combinar"},{" "}
                        {item.institutionCollectionTimeWindow || "14:00 às 17:00"}
                      </span>
                    </p>

                    <ol className="mt-4 grid grid-cols-4 gap-1.5" aria-label="Andamento da coleta">
                      {INSTITUTION_TIMELINE_STEPS.map((step, idx) => {
                        const isDone = idx <= currentStepIndex;
                        const isCurrent = idx === currentStepIndex;
                        return (
                          <li key={step.id} aria-current={isCurrent ? "step" : undefined}>
                            <span
                              className={`block h-1.5 rounded-full ${
                                isDone ? "bg-reusa-700 dark:bg-reusa-300" : "bg-slate-300 dark:bg-slate-700"
                              }`}
                            />
                            <span
                              className={`mt-2 block text-xs sm:text-sm ${
                                isCurrent
                                  ? "font-semibold text-slate-950 dark:text-white"
                                  : isDone
                                  ? "text-slate-700 dark:text-slate-300"
                                  : "text-slate-500 dark:text-slate-400"
                              }`}
                            >
                              {step.label}
                            </span>
                          </li>
                        );
                      })}
                    </ol>
                  </>
                )}

                {inst && (
                  <p className="mt-6 text-sm text-slate-600 dark:text-slate-400">
                    {inst.address}. WhatsApp {inst.whatsapp || inst.phone}.
                  </p>
                )}
              </section>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={!!rescheduleItem}
        onClose={() => setRescheduleItem(null)}
        title="Mudar data da coleta"
        description="A instituição recebe a nova data e confirma com você."
      >
        <div className="space-y-4">
          <div>
            <label htmlFor="new-date" className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5">
              Dia
            </label>
            <input
              id="new-date"
              type="date"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              min={new Date().toISOString().split("T")[0]}
              className={selectCls}
            />
          </div>

          <div>
            <label htmlFor="new-time" className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5">
              Horário
            </label>
            <select
              id="new-time"
              value={newTimeWindow}
              onChange={(e) => setNewTimeWindow(e.target.value)}
              className={selectCls}
            >
              <option value="09:00 às 12:00">Manhã, 9h às 12h</option>
              <option value="14:00 às 17:00">Tarde, 14h às 17h</option>
              <option value="10:00 às 16:00">Horário comercial, 10h às 16h</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setRescheduleItem(null)}>
              Cancelar
            </Button>
            <Button type="button" onClick={handleConfirmReschedule} disabled={!newDate}>
              Salvar data
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
