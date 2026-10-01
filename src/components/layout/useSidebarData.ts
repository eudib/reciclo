"use client";

import { useEffect, useState } from "react";
import {
  getConversations,
  getInstitutions,
  getListings,
  getProposals,
  getReviewTickets,
  getDeliveryOrders,
} from "@/lib/db/storage";
import { User } from "@/lib/db/types";
import { formatDistance } from "@/lib/utils";

export interface TodoItem {
  id: string;
  href: string;
  title: string;
  detail: string;
  photo?: string;
}

export interface NearbyItem {
  id: string;
  title: string;
  photo: string;
  where: string;
}

export interface SidebarData {
  pendingProposals: number;
  unreadMessages: number;
  reviewsInProgress: number;
  todos: TodoItem[];
  nearby: NearbyItem[];
  donatedCount: number;
  wasteAvoidedKg: number;
}

const EMPTY: SidebarData = {
  pendingProposals: 0,
  unreadMessages: 0,
  reviewsInProgress: 0,
  todos: [],
  nearby: [],
  donatedCount: 0,
  wasteAvoidedKg: 0,
};

function formatShortDate(value?: string) {
  if (!value) return "data a combinar";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value.split("-").reverse().slice(0, 2).join("/");
  return value;
}

/**
 * Junta o que a barra lateral mostra: contadores da navegação,
 * a lista "Pra resolver" e o impacto da pessoa.
 * Recarrega sempre que a rota muda, para refletir o que acabou de ser feito.
 */
export function useSidebarData(user: User | null, pathname: string): SidebarData {
  const [data, setData] = useState<SidebarData>(EMPTY);

  useEffect(() => {
    if (!user) {
      setData(EMPTY);
      return;
    }
    let cancelled = false;

    Promise.all([
      getListings(),
      getProposals(),
      getConversations(user.id),
      getReviewTickets(user.id),
      getInstitutions(),
      getDeliveryOrders(),
    ]).then(([listings, proposals, conversations, tickets, institutions, orders]) => {
      if (cancelled) return;

      const mine = listings.filter((l) => l.ownerId === user.id);
      const mineIds = new Set(mine.map((l) => l.id));
      const pending = proposals.filter((p) => mineIds.has(p.listingId) && p.status === "pendente");
      const inReview = tickets.filter((t) => t.status === "em_analise");

      const todos: TodoItem[] = [];

      pending.forEach((p) =>
        todos.push({
          id: `prop-${p.id}`,
          href: "/meus-anuncios",
          title: `${p.interestedUserName.split(" ")[0]} quer ${
            p.preferenceType === "pickup" ? "buscar" : "receber"
          }`,
          detail: p.listingTitle,
          photo: p.listingPhoto,
        })
      );

      mine
        .filter(
          (l) =>
            l.destinationType === "institution" &&
            l.institutionStatus &&
            !["coletado", "cancelado"].includes(l.institutionStatus)
        )
        .forEach((l) => {
          const inst = institutions.find((i) => i.id === l.institutionId);
          todos.push({
            id: `coleta-${l.id}`,
            href: "/meus-anuncios",
            title: `Coleta em ${formatShortDate(l.institutionCollectionDate)}`,
            detail: `${l.title}${inst ? `, ${inst.name}` : ""}`,
            photo: l.photos[0],
          });
        });

      orders
        .filter((o) => o.buyerId === user.id && o.status !== "entregue")
        .forEach((o) => {
          const l = listings.find((x) => x.id === o.listingId);
          todos.push({
            id: `frete-${o.id}`,
            href: "/entregas",
            title: "Frete a caminho",
            detail: l?.title ?? o.vehicleLabel,
            photo: l?.photos[0],
          });
        });

      inReview.forEach((t) =>
        todos.push({
          id: `rev-${t.id}`,
          href: "/revisoes",
          title: "Revisão em andamento",
          detail: t.listingTitle,
        })
      );

      setData({
        pendingProposals: pending.length,
        unreadMessages: conversations.reduce((acc, c) => acc + (c.unreadCount || 0), 0),
        reviewsInProgress: inReview.length,
        todos,
        nearby: listings
          .filter((l) => l.ownerId !== user.id && l.status === "disponivel")
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, 2)
          .map((l) => ({
            id: l.id,
            title: l.title,
            photo: l.photos[0],
            where: `${l.neighborhood}, a ${formatDistance(l.distanceKm ?? 2.5)}`,
          })),
        donatedCount: user.donationsCompleted,
        // Mesma estimativa usada no Perfil
        wasteAvoidedKg: Math.round(
          user.donationsCompleted * 18.5 + mine.reduce((acc, l) => acc + (l.weightKg || 10), 0)
        ),
      });
    });

    return () => {
      cancelled = true;
    };
  }, [user, pathname]);

  return data;
}
