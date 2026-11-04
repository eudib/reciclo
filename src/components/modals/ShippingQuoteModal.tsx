"use client";

import Link from "next/link";
import React, { useState, useMemo } from "react";
import { Truck, Bike, PackageCheck, Check } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Listing, DeliveryQuote } from "@/lib/db/types";
import { useAuthStore } from "@/lib/auth/auth-store";
import { createDeliveryOrder } from "@/lib/db/storage";
import { formatCurrency } from "@/lib/utils";

interface ShippingQuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  listing: Listing;
  onOrderCreated?: () => void;
}

export function ShippingQuoteModal({
  isOpen,
  onClose,
  listing,
  onOrderCreated,
}: ShippingQuoteModalProps) {
  const { user } = useAuthStore();
  const [selectedQuoteId, setSelectedQuoteId] = useState<string>("");
  const [includeDisassembly, setIncludeDisassembly] = useState(false);
  const [includeHelper, setIncludeHelper] = useState(true);
  const [address, setAddress] = useState(
    user ? `${user.neighborhood}, ${user.city} - ${user.state} (CEP ${user.cep})` : ""
  );
  const [orderCreated, setOrderCreated] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [addressError, setAddressError] = useState(false);

  // Determina modalidade adequada baseada no peso, dimensões e porte
  const modalityInfo = useMemo(() => {
    const weight = listing.weightKg || 10;
    const isBulky =
      listing.dimensions.heightCm > 150 ||
      listing.dimensions.widthCm > 150 ||
      weight > 30 ||
      listing.category === "Móveis" ||
      listing.aiReport?.estimatedSize === "grande";

    const isMedium =
      !isBulky &&
      (weight > 7 ||
        listing.dimensions.widthCm > 60 ||
        listing.aiReport?.estimatedSize === "medio");

    if (isBulky) {
      return {
        vehicleType: "caminhao" as const,
        vehicleLabel: "Utilitário grande com ajudante",
        icon: Truck,
        description: "Para sofás, geladeiras, armários e outras cargas grandes. O ajudante carrega e amarra.",
        basePrice: 95.0,
      };
    } else if (isMedium) {
      return {
        vehicleType: "utilitario" as const,
        vehicleLabel: "Carro utilitário (Fiorino ou Spin)",
        icon: PackageCheck,
        description: "Para micro-ondas, TVs, sacolas de roupa e caixas médias. Carga fechada, protegida da chuva.",
        basePrice: 42.0,
      };
    } else {
      return {
        vehicleType: "motoboy" as const,
        vehicleLabel: "Moto com baú",
        icon: Bike,
        description: "Para coisas pequenas de até 7 kg: ferramentas, brinquedos, acessórios.",
        basePrice: 19.5,
      };
    }
  }, [listing]);

  // Simula 3 transportadoras parceiras
  const quotes: DeliveryQuote[] = useMemo(() => {
    const dist = listing.distanceKm ?? 3.5;
    const base = modalityInfo.basePrice + dist * 2.8;

    return [
      {
        id: "quote-1",
        listingId: listing.id,
        partnerName: "ReCiclo Entregas",
        partnerLogo: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=100&auto=format&fit=crop&q=80",
        vehicleType: modalityInfo.vehicleType,
        vehicleLabel: modalityInfo.vehicleLabel,
        price: Math.round(base),
        estimatedDays: "Hoje (até as 19h)",
        partnerRating: 4.9,
        includesHelper: modalityInfo.vehicleType === "caminhao",
        includesDisassembly: false,
      },
      {
        id: "quote-2",
        listingId: listing.id,
        partnerName: "Loggi Parceira Verde",
        partnerLogo: "https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=100&auto=format&fit=crop&q=80",
        vehicleType: modalityInfo.vehicleType,
        vehicleLabel: modalityInfo.vehicleLabel,
        price: Math.round(base * 0.92),
        estimatedDays: "Amanhã pela manhã",
        partnerRating: 4.8,
        includesHelper: modalityInfo.vehicleType === "caminhao",
        includesDisassembly: false,
      },
      {
        id: "quote-3",
        listingId: listing.id,
        partnerName: "Lalamove Sustentável",
        partnerLogo: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=100&auto=format&fit=crop&q=80",
        vehicleType: modalityInfo.vehicleType,
        vehicleLabel: modalityInfo.vehicleLabel,
        price: Math.round(base * 1.05),
        estimatedDays: "No horário que você escolher",
        partnerRating: 5.0,
        includesHelper: true,
        includesDisassembly: false,
      },
    ];
  }, [listing, modalityInfo]);

  const selectedQuote = quotes.find((q) => q.id === (selectedQuoteId || quotes[0].id)) || quotes[0];

  const totalPrice =
    selectedQuote.price +
    (includeDisassembly ? 40 : 0) +
    (includeHelper && modalityInfo.vehicleType !== "caminhao" ? 30 : 0);

  const handleConfirmOrder = async () => {
    if (!user) return;
    if (!address.trim()) {
      setAddressError(true);
      return;
    }
    setIsSubmitting(true);
    try {
      const order = await createDeliveryOrder({
        listingId: listing.id,
        quoteId: selectedQuote.id,
        buyerId: user.id,
        sellerId: listing.ownerId,
        partnerName: selectedQuote.partnerName,
        vehicleLabel: selectedQuote.vehicleLabel,
        price: totalPrice,
        deliveryAddress: address,
      });

      setOrderCreated(order);
      onOrderCreated?.();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setOrderCreated(null);
    onClose();
  };

  const ModalityIcon = modalityInfo.icon;

  const trackingSteps = [
    { label: "Aceito", detail: "Motorista confirmado.", done: true, current: false },
    {
      label: "Indo buscar",
      detail: `A caminho do ${listing.neighborhood} para pegar o objeto.`,
      done: false,
      current: true,
    },
    { label: "Em transporte", detail: "Objeto a caminho do seu endereço.", done: false, current: false },
    { label: "Entregue", detail: "Você confere e confirma o recebimento.", done: false, current: false },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={orderCreated ? "Frete contratado" : "Receber em casa"}
      description={
        orderCreated
          ? `${orderCreated.partnerName} vai buscar com ${listing.ownerName.split(" ")[0]} e levar até você.`
          : "Escolhemos o veículo pelo tamanho e peso do objeto. O objeto é doado; você paga só o frete."
      }
      maxWidth="lg"
    >
      {orderCreated ? (
        <div className="space-y-6">
          <ol className="relative space-y-5 pl-9">
            <span aria-hidden className="absolute left-[11px] top-2 bottom-2 w-px bg-slate-300 dark:bg-slate-700" />
            {trackingSteps.map((step, idx) => (
              <li key={step.label} className="relative" aria-current={step.current ? "step" : undefined}>
                <span
                  className={`absolute -left-9 top-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold tabular ${
                    step.done
                      ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                      : step.current
                      ? "bg-reusa-700 text-white dark:bg-reusa-300 dark:text-reusa-950"
                      : "bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {step.done ? <Check className="w-3.5 h-3.5" strokeWidth={3} /> : idx + 1}
                </span>
                <p
                  className={`text-sm font-semibold ${
                    step.done || step.current ? "text-slate-900 dark:text-slate-100" : "text-slate-500"
                  }`}
                >
                  {step.label}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400">{step.detail}</p>
              </li>
            ))}
          </ol>

          <div className="flex justify-end gap-2">
            <Link href="/entregas" onClick={handleClose}>
              <Button variant="outline">Acompanhar em Entregas</Button>
            </Link>
            <Button onClick={handleClose}>Fechar</Button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-start gap-3">
            <ModalityIcon className="w-6 h-6 text-slate-700 dark:text-slate-300 shrink-0 mt-0.5" />
            <div>
              <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {modalityInfo.vehicleLabel}
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-400">{modalityInfo.description}</p>
            </div>
          </div>

          <fieldset>
            <legend className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2">
              Transportadora
            </legend>
            <div className="rounded-lg border border-slate-300 dark:border-slate-700 divide-y divide-slate-200 dark:divide-slate-800 overflow-hidden">
              {quotes.map((quote) => {
                const isSelected = (selectedQuoteId || quotes[0].id) === quote.id;
                return (
                  <label
                    key={quote.id}
                    className={`flex items-center gap-3 px-3.5 py-3 cursor-pointer transition-colors ${
                      isSelected ? "bg-reusa-50 dark:bg-reusa-950/60" : "hover:bg-slate-50 dark:hover:bg-slate-800/60"
                    }`}
                  >
                    <input
                      type="radio"
                      name="quote"
                      checked={isSelected}
                      onChange={() => setSelectedQuoteId(quote.id)}
                      className="w-4 h-4 accent-reusa-700"
                    />
                    <span className="flex-1 min-w-0">
                      <span className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {quote.partnerName}
                      </span>
                      <span className="block text-sm text-slate-600 dark:text-slate-400">
                        {quote.estimatedDays}, nota {quote.partnerRating}
                      </span>
                    </span>
                    <span className="text-base font-semibold tabular text-slate-900 dark:text-slate-100">
                      {formatCurrency(quote.price)}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {(listing.needsDisassembly || modalityInfo.vehicleType !== "caminhao") && (
            <fieldset className="space-y-2">
              <legend className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2">
                Extras
              </legend>
              {listing.needsDisassembly && (
                <label className="flex items-center justify-between gap-3 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={includeDisassembly}
                      onChange={(e) => setIncludeDisassembly(e.target.checked)}
                      className="w-4 h-4 accent-reusa-700"
                    />
                    <span>Desmontar e montar de novo</span>
                  </span>
                  <span className="tabular">+ R$ 40,00</span>
                </label>
              )}
              {modalityInfo.vehicleType !== "caminhao" && (
                <label className="flex items-center justify-between gap-3 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={includeHelper}
                      onChange={(e) => setIncludeHelper(e.target.checked)}
                      className="w-4 h-4 accent-reusa-700"
                    />
                    <span>Ajudante para escada ou elevador</span>
                  </span>
                  <span className="tabular">+ R$ 30,00</span>
                </label>
              )}
            </fieldset>
          )}

          <div>
            <label htmlFor="ship-address" className="block text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1.5">
              Entregar em
            </label>
            <input
              id="ship-address"
              type="text"
              value={address}
              onChange={(e) => {
                setAddress(e.target.value);
                setAddressError(false);
              }}
              placeholder="Rua, número, bairro"
              autoComplete="street-address"
              className="w-full h-11 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm"
            />
            {addressError && (
              <p role="alert" className="mt-1.5 text-sm text-rose-700 dark:text-rose-400">
                Informe o endereço de entrega.
              </p>
            )}
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Total{" "}
              <span className="block text-2xl font-extrabold font-display tabular text-slate-950 dark:text-white">
                {formatCurrency(totalPrice)}
              </span>
            </p>
            <div className="flex gap-2">
              <Button type="button" variant="ghost" onClick={handleClose}>
                Cancelar
              </Button>
              <Button type="button" isLoading={isSubmitting} onClick={handleConfirmOrder}>
                Contratar frete
              </Button>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
