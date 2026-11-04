"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowUp,
  ChevronLeft,
  Send,
  Image as ImageIcon,
  MapPin,
  Truck,
  CheckCheck,
  Clock,
  X,
} from "lucide-react";
import { compressImage, ImageError } from "@/lib/images";
import { useImageDropPaste } from "@/components/ui/ImageDropZone";
import { useAuthStore } from "@/lib/auth/auth-store";
import {
  getConversationById,
  getMessages,
  sendMessage,
  getListingById,
} from "@/lib/db/storage";
import { Conversation, ChatMessage, Listing } from "@/lib/db/types";
import { Button } from "@/components/ui/Button";
import { PickupModal } from "@/components/modals/PickupModal";
import { ShippingQuoteModal } from "@/components/modals/ShippingQuoteModal";
import { formatDateTime } from "@/lib/utils";

const QUICK_PROMPTS = [
  "Ainda está disponível?",
  "Posso buscar hoje à tarde?",
  "Está funcionando direitinho?",
  "Prefiro receber com frete, tudo bem?",
];

export default function ChatDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const id = params?.id as string;

  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [listing, setListing] = useState<Listing | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [textInput, setTextInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  // Foto escolhida, arrastada ou colada: aparece como prévia antes de enviar
  const [pendingImage, setPendingImage] = useState<string | null>(null);
  const [imageError, setImageError] = useState("");

  // Modais de atalhos rápidos
  const [isPickupModalOpen, setIsPickupModalOpen] = useState(false);
  const [isShippingModalOpen, setIsShippingModalOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  // Mensagens que já estavam na tela ao abrir a conversa não animam; só as novas.
  const seenIds = useRef<Set<string> | null>(null);
  const [pendingIds, setPendingIds] = useState<string[]>([]);
  const reduceMotion = useReducedMotion();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const loadChat = async () => {
    if (!id) return;
    const conv = await getConversationById(id, user?.id);
    if (conv) {
      setConversation(conv);
      const [msgs, item] = await Promise.all([
        getMessages(id),
        getListingById(conv.listingId),
      ]);
      if (!seenIds.current) seenIds.current = new Set(msgs.map((m) => m.id));
      setMessages(msgs);
      setListing(item);
      setTimeout(scrollToBottom, 100);
    }
  };

  useEffect(() => {
    loadChat();
  }, [id, user?.id]);

  const attachImage = async (files: File[]) => {
    setImageError("");
    try {
      setPendingImage(await compressImage(files[0], 1280, 0.8));
    } catch (e) {
      setImageError(e instanceof ImageError ? e.message : "Não deu para anexar essa imagem.");
    }
  };
  useImageDropPaste(attachImage, "Foto para a conversa");

  const handleSend = async (customText?: string, imageUrl?: string) => {
    const textToSend = customText || textInput.trim();
    if (!textToSend && !imageUrl) return;
    if (!user || !conversation) return;

    // Mostra a mensagem na hora, com relógio, e confirma quando salvar.
    const tempId = `envio-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      {
        id: tempId,
        conversationId: conversation.id,
        senderId: user.id,
        text: textToSend,
        imageUrl,
        createdAt: new Date().toISOString(),
      } as ChatMessage,
    ]);
    setPendingIds((prev) => [...prev, tempId]);
    setTextInput("");
    setTimeout(scrollToBottom, 30);

    setIsSending(true);
    try {
      const sent = await sendMessage(conversation.id, user.id, textToSend, imageUrl);
      // A mensagem salva substitui a provisória sem animar de novo.
      seenIds.current?.add(sent.id);
      await loadChat();
      setPendingIds((prev) => prev.filter((p) => p !== tempId));
    } catch (err) {
      console.error(err);
    } finally {
      setIsSending(false);
    }
  };

  if (!conversation) {
    return (
      <div className="fixed inset-0 z-30 pt-[calc(env(safe-area-inset-top)+4rem)] md:pt-6 md:static md:h-[calc(100dvh-6rem)] bg-background md:bg-transparent md:rounded-xl md:border border-slate-300 dark:border-slate-700 p-6 space-y-3 animate-pulse" aria-busy="true">
        <div className="h-11 w-1/2 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-14 w-2/3 ml-auto rounded-xl bg-slate-200 dark:bg-slate-800" />
        <div className="h-14 w-1/2 rounded-xl bg-slate-200 dark:bg-slate-800" />
        <div className="h-14 w-3/5 ml-auto rounded-xl bg-slate-200 dark:bg-slate-800" />
      </div>
    );
  }

  return (
    // No celular o chat ocupa a tela inteira, como o app de Mensagens do iPhone
    <div className="fixed inset-0 z-30 md:static flex flex-col md:h-[calc(100dvh-6rem)] bg-background md:bg-white md:dark:bg-slate-900 md:rounded-xl md:border border-slate-300 dark:border-slate-700 overflow-hidden">
      {/* CABEÇALHO DO CHAT (Com miniatura do anúncio e atalhos rápidos) */}
      <div className="glass-bar md:bg-transparent md:[backdrop-filter:none] shadow-[0_0.5px_0_var(--hairline)] md:shadow-none pt-[env(safe-area-inset-top)] md:pt-3 px-2 pb-2 md:p-3 sm:px-4 md:border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 shrink-0 z-10">
        <div className="flex items-center gap-2.5 md:gap-3 min-w-0 pt-1 md:pt-0">
          <Link
            href="/conversas"
            className="press md:hidden flex items-center h-11 text-reusa-700 dark:text-lime-400 shrink-0 -mr-1"
            aria-label="Voltar para conversas"
          >
            <ChevronLeft className="w-8 h-8" strokeWidth={2.25} />
          </Link>
          <Link
            href="/conversas"
            className="hidden md:block p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 transition-colors shrink-0"
            aria-label="Voltar para conversas"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>

          {/* Miniatura do Anúncio */}
          <Link
            href={`/explorar/${conversation.listingId}`}
            className="relative shrink-0 group"
            title="Ver página do anúncio"
          >
            <img
              src={conversation.listingPhoto}
              alt=""
              className="w-10 h-10 md:w-11 md:h-11 rounded-full md:rounded-md object-cover"
            />
          </Link>

          <div className="min-w-0 flex-1">
            <Link
              href={`/usuarios/${conversation.participantIds.find((p) => p !== user?.id) ?? conversation.otherUserId}`}
              className="block text-[15px] font-semibold text-slate-900 dark:text-slate-100 truncate hover:underline underline-offset-4"
              title="Ver perfil"
            >
              {conversation.otherUserName}
            </Link>
            <p className="text-sm text-slate-600 dark:text-slate-400 truncate">
              {conversation.listingTitle}
            </p>
          </div>
        </div>

        {/* Atalhos Rápidos para Retirada e Entrega */}
        {listing?.status === "disponivel" && listing.ownerId !== user?.id && (
          <div className="flex items-center gap-2 pl-1 sm:pl-0 sm:self-center shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsPickupModalOpen(true)}
              className="h-9 rounded-full sm:rounded-xl border-0 sm:border bg-[var(--fill)] dark:bg-[var(--fill)] sm:bg-white sm:dark:bg-transparent text-[13px] sm:text-xs"
            >
              <MapPin className="w-4 h-4" />
              <span>Combinar retirada</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsShippingModalOpen(true)}
              className="h-9 rounded-full sm:rounded-xl border-0 sm:border bg-[var(--fill)] dark:bg-[var(--fill)] sm:bg-white sm:dark:bg-transparent text-[13px] sm:text-xs"
            >
              <Truck className="w-4 h-4" />
              <span>Pedir frete</span>
            </Button>
          </div>
        )}
      </div>

      {/* ÁREA DE MENSAGENS (Scrollable) */}
      <div className="flex-1 overflow-y-auto overscroll-contain px-3 py-4 sm:p-6 space-y-2 sm:space-y-3 md:bg-slate-50 md:dark:bg-slate-950/40">
        {/* Card informativo de início */}
        <div className="text-center py-2">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Combine tudo por aqui. Nunca passe senhas nem códigos recebidos por SMS.
          </span>
        </div>

        {messages.map((msg) => {
          const isMe = user && msg.senderId === user.id;
          const isNew = !!seenIds.current && !seenIds.current.has(msg.id) && !reduceMotion;
          const isPending = pendingIds.includes(msg.id);

          return (
            <motion.div
              key={msg.id}
              initial={isNew ? { opacity: 0, y: 14, scale: 0.94 } : false}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 420, damping: 30 }}
              style={{ transformOrigin: isMe ? "100% 100%" : "0% 100%" }}
              className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
            >
              <div
                className={`max-w-[78%] sm:max-w-[70%] rounded-[20px] md:rounded-xl px-3.5 py-2 md:py-2.5 text-[16px] md:text-[15px] leading-snug md:leading-relaxed ${
                  isMe
                    ? "bg-reusa-700 text-white rounded-br-md md:rounded-br-sm dark:bg-reusa-300 dark:text-reusa-950"
                    : "bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 md:border border-slate-200 dark:border-slate-700 rounded-bl-md md:rounded-bl-sm"
                }`}
              >
                {msg.imageUrl && (
                  <img
                    src={msg.imageUrl}
                    alt="Foto enviada na conversa"
                    className="rounded-md mb-2 max-h-48 object-cover w-full"
                  />
                )}
                {msg.text.trim() && <p>{msg.text}</p>}
                <div
                  className={`text-[10px] mt-1 flex items-center justify-end gap-1 ${
                    isMe ? "text-reusa-100 dark:text-reusa-800" : "text-slate-500"
                  }`}
                >
                  <span>{isPending ? "enviando" : formatDateTime(msg.createdAt)}</span>
                  {isMe &&
                    (isPending ? (
                      <Clock className="w-3 h-3" aria-label="Enviando" />
                    ) : (
                      <CheckCheck className="w-3 h-3" aria-label="Enviada" />
                    ))}
                </div>
              </div>
            </motion.div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* SUGESTÕES RÁPIDAS DE MENSAGEM */}
      <div className="px-3 sm:px-4 py-2 md:border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 overflow-x-auto shrink-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {QUICK_PROMPTS.map((prompt, i) => (
          <button
            key={i}
            type="button"
            onClick={() => handleSend(prompt)}
            className="press text-sm px-3.5 h-9 md:h-auto md:py-1 rounded-full md:rounded-md border border-reusa-700/30 dark:border-lime-400/30 md:border-slate-300 md:dark:border-slate-700 hover:border-slate-500 text-reusa-800 dark:text-lime-300 md:text-slate-700 md:dark:text-slate-300 whitespace-nowrap transition-colors"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* INPUT DE MENSAGEM */}
      <div className="glass-bar md:bg-transparent md:[backdrop-filter:none] px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:p-4 sm:px-4 md:border-t border-slate-200 dark:border-slate-800 shrink-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (pendingImage) {
              handleSend(textInput.trim() || " ", pendingImage);
              setPendingImage(null);
            } else {
              handleSend();
            }
          }}
          className="flex flex-wrap items-center gap-2"
        >
          {(pendingImage || imageError) && (
            <div className="basis-full flex items-center gap-3 pb-1">
              {pendingImage && (
                <span className="relative">
                  <img src={pendingImage} alt="Foto a enviar" className="h-16 w-16 rounded-md object-cover" />
                  <button
                    type="button"
                    onClick={() => setPendingImage(null)}
                    aria-label="Tirar foto"
                    className="absolute -top-1.5 -right-1.5 w-6 h-6 grid place-items-center rounded-full bg-slate-900 text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              )}
              <span className={imageError ? "text-sm text-rose-700 dark:text-rose-400" : "text-sm text-slate-600 dark:text-slate-400"}>
                {imageError || "Escreva algo se quiser e envie."}
              </span>
            </div>
          )}
          <label
            aria-label="Enviar foto"
            className="press w-11 h-11 md:w-auto md:h-auto grid place-items-center md:block md:p-2.5 rounded-full md:rounded-md text-slate-500 dark:text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors shrink-0"
            title="Enviar foto"
          >
            <ImageIcon className="w-5 h-5" />
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.length) attachImage(Array.from(e.target.files));
                e.target.value = "";
              }}
            />
          </label>

          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Escreva uma mensagem ou cole uma foto"
            aria-label="Mensagem"
            className="flex-1 min-w-0 h-10 md:h-11 rounded-full md:rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 md:px-3.5 text-[15px] text-slate-900 dark:text-slate-100 focus:outline-none focus:border-reusa-700 focus:ring-1 focus:ring-reusa-700"
          />

          <Button
            type="submit"
            variant="primary"
            isLoading={isSending}
            disabled={!textInput.trim() && !pendingImage}
            className="h-10 w-10 p-0 rounded-full sm:h-11 sm:w-auto sm:px-4 sm:rounded-xl"
            aria-label="Enviar mensagem"
          >
            <span className="hidden sm:inline">Enviar</span>
            {!isSending && <ArrowUp className="w-5 h-5 sm:hidden" strokeWidth={2.5} />}
          </Button>
        </form>
      </div>

      {/* Modais Vinculados */}
      {listing && (
        <>
          <PickupModal
            isOpen={isPickupModalOpen}
            onClose={() => setIsPickupModalOpen(false)}
            listing={listing}
            onSuccess={() => handleSend("Mandei um pedido de retirada com dia e horário.")}
          />
          <ShippingQuoteModal
            isOpen={isShippingModalOpen}
            onClose={() => setIsShippingModalOpen(false)}
            listing={listing}
            onOrderCreated={loadChat}
          />
        </>
      )}
    </div>
  );
}
