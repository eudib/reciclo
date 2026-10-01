"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Listing } from "@/lib/db/types";
import { useAuthStore } from "@/lib/auth/auth-store";
import { createProposal } from "@/lib/db/storage";

interface PickupModalProps {
  isOpen: boolean;
  onClose: () => void;
  listing: Listing;
  onSuccess?: () => void;
}

export function PickupModal({
  isOpen,
  onClose,
  listing,
  onSuccess,
}: PickupModalProps) {
  const { user } = useAuthStore();
  const [date, setDate] = useState("");
  const [timeWindow, setTimeWindow] = useState("Tarde (14h às 18h)");
  const [message, setMessage] = useState(
    "Oi! Tenho interesse e posso buscar no dia e horário que sugeri. Pode ser?"
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsSubmitting(true);
    try {
      await createProposal({
        listingId: listing.id,
        listingTitle: listing.title,
        listingPhoto: listing.photos[0],
        interestedUserId: user.id,
        interestedUserName: user.name,
        interestedUserAvatar: user.avatar,
        interestedUserRating: user.rating,
        interestedUserDistanceKm: listing.distanceKm ?? 2.5,
        preferenceType: "pickup",
        message,
        proposedDate: date || new Date(Date.now() + 86400000).toISOString().split("T")[0],
        proposedTimeWindow: timeWindow,
      });

      setIsSubmitted(true);
      if (onSuccess) onSuccess();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setIsSubmitted(false);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={isSubmitted ? "Pedido enviado" : "Combinar retirada"}
      description={isSubmitted ? undefined : "Diga quando você pode buscar. Se aceitar, o endereço completo aparece na conversa."}
      maxWidth="md"
    >
      {isSubmitted ? (
        <div className="space-y-4" role="status">
          <p className="text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
            {listing.ownerName.split(" ")[0]} vai receber seu pedido para buscar{" "}
            <strong className="font-semibold text-slate-900 dark:text-slate-100">{listing.title}</strong>.
            Quando aceitar, o endereço completo aparece em Conversas.
          </p>
          <div className="flex justify-end">
            <Button onClick={handleClose}>Fechar</Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <img src={listing.photos[0]} alt="" className="w-12 h-12 rounded-md object-cover" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                {listing.title}
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {listing.neighborhood}, a {listing.distanceKm ?? 2.5} km
              </p>
            </div>
          </div>

          <div>
            <label htmlFor="pickup-date" className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5">
              Dia
            </label>
            <input
              id="pickup-date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              min={new Date().toISOString().split("T")[0]}
              className="w-full h-11 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="pickup-time" className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5">
              Horário
            </label>
            <select
              id="pickup-time"
              value={timeWindow}
              onChange={(e) => setTimeWindow(e.target.value)}
              className="w-full h-11 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm cursor-pointer"
            >
              <option value="Manhã (08h às 12h)">Manhã (08h às 12h)</option>
              <option value="Tarde (14h às 18h)">Tarde (14h às 18h)</option>
              <option value="Noite (18h às 21h)">Noite (18h às 21h)</option>
              <option value="Fim de Semana (A combinar)">Fim de semana (a combinar)</option>
            </select>
          </div>

          <div>
            <label htmlFor="pickup-msg" className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5">
              Mensagem
            </label>
            <textarea
              id="pickup-msg"
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 ">
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={isSubmitting}
            >
              Enviar pedido
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
