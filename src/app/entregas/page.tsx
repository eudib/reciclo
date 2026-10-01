"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Truck } from "lucide-react";
import { useAuthStore } from "@/lib/auth/auth-store";
import { cancelDeliveryOrder, getDeliveryOrders, getListings } from "@/lib/db/storage";
import type { DeliveryOrder, Listing } from "@/lib/db/types";
import { Button } from "@/components/ui/Button";
import { cn, formatCurrency, formatDateTime } from "@/lib/utils";

const STEPS: { status: DeliveryOrder["status"]; label: string; detail: string }[] = [
  { status: "aceito", label: "Aceito", detail: "A transportadora confirmou o frete." },
  { status: "a_caminho_coleta", label: "Indo buscar", detail: "Motorista a caminho de quem doa." },
  { status: "em_transporte", label: "Em transporte", detail: "O objeto está a caminho do seu endereço." },
  { status: "entregue", label: "Entregue", detail: "Você conferiu e recebeu." },
];

export default function EntregasPage() {
  const { user } = useAuthStore();
  const [orders, setOrders] = useState<DeliveryOrder[] | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);

  const load = async () => {
    if (!user) return;
    const [all, ls] = await Promise.all([getDeliveryOrders(), getListings()]);
    setOrders(all.filter((o) => o.buyerId === user.id || o.sellerId === user.id));
    setListings(ls);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  return (
    <div>
      <header className="pb-6 border-b border-slate-300 dark:border-slate-700">
        <h1 className="text-5xl font-extrabold leading-[0.95] text-slate-950 dark:text-white">Entregas</h1>
        <p className="mt-3 text-[15px] text-slate-600 dark:text-slate-400 max-w-lg">
          Fretes que você contratou para receber em casa e os que vão buscar objetos seus.
        </p>
      </header>

      {!orders ? (
        <div className="py-10 space-y-6 animate-pulse" aria-busy="true">
          {[0, 1].map((i) => (
            <div key={i} className="h-24 rounded-lg bg-slate-200 dark:bg-slate-800" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="py-12 max-w-md">
          <Truck className="w-8 h-8 text-slate-400" strokeWidth={1.5} />
          <p className="mt-3 text-[15px] text-slate-700 dark:text-slate-300">
            Nenhum frete ainda. Na página de um anúncio, use “Receber em casa com frete” para pedir um.
          </p>
          <Link href="/explorar" className="inline-block mt-5">
            <Button>Ver anúncios</Button>
          </Link>
        </div>
      ) : (
        <ul className="grid 2xl:grid-cols-2 gap-x-16 [&>li]:border-b [&>li]:border-slate-300 dark:[&>li]:border-slate-700">
          {orders.map((o) => {
            const listing = listings.find((l) => l.id === o.listingId);
            const current = STEPS.findIndex((s) => s.status === o.status);
            const receiving = o.buyerId === user?.id;
            return (
              <li key={o.id} className="py-8">
                <div className="flex items-start gap-4">
                  {listing && (
                    <img src={listing.photos[0]} alt="" className="w-24 h-20 rounded-md object-cover bg-slate-200 dark:bg-slate-800 shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {receiving ? "Você vai receber" : "Vão buscar o seu objeto"}
                    </p>
                    <h2 className="text-2xl font-extrabold leading-tight text-slate-950 dark:text-white">
                      {listing ? (
                        <Link href={`/explorar/${listing.id}`} className="hover:underline underline-offset-4">
                          {listing.title}
                        </Link>
                      ) : (
                        "Anúncio removido"
                      )}
                    </h2>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                      {o.partnerName} · {o.vehicleLabel} · <span className="tabular">{formatCurrency(o.price)}</span>
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Entrega em {o.deliveryAddress} · pedido em {formatDateTime(o.createdAt)}
                    </p>
                  </div>
                </div>

                <ol className="mt-6 grid grid-cols-4 gap-2" aria-label="Andamento da entrega">
                  {STEPS.map((s, i) => {
                    const done = i < current || o.status === "entregue";
                    const now = i === current && o.status !== "entregue";
                    return (
                      <li key={s.status} aria-current={now ? "step" : undefined}>
                        <span className={cn("block h-1.5 rounded-full", i <= current ? "bg-reusa-600 dark:bg-reusa-400" : "bg-slate-300 dark:bg-slate-700")} />
                        <p className={cn("mt-2 flex items-center gap-1 text-sm", now || done ? "font-semibold text-slate-900 dark:text-slate-100" : "text-slate-500 dark:text-slate-400")}>
                          {done && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                          {s.label}
                        </p>
                        {now && <p className="text-xs text-slate-600 dark:text-slate-400">{s.detail}</p>}
                      </li>
                    );
                  })}
                </ol>

                {receiving && o.status === "aceito" && (
                  <button
                    type="button"
                    onClick={async () => {
                      if (!confirm("Cancelar este frete? O objeto volta a ficar disponível.")) return;
                      await cancelDeliveryOrder(o.id);
                      load();
                    }}
                    className="mt-5 text-sm font-medium text-rose-700 dark:text-rose-400 underline underline-offset-4"
                  >
                    Cancelar frete
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
