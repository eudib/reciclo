"use client";

import { useEffect, useState } from "react";
import { getConversations, getListings, getMessages } from "@/lib/db/storage";
import { BadgeState, computeStats, evaluateBadges } from "@/lib/badges";
import type { Listing, User } from "@/lib/db/types";

/** Calcula os selos de qualquer pessoa a partir dos dados dela. */
export function useUserBadges(user: User | null) {
  const [badges, setBadges] = useState<BadgeState[] | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    (async () => {
      const [all, convs] = await Promise.all([getListings(), getConversations(user.id)]);
      const lists = await Promise.all(convs.map((c) => getMessages(c.id)));
      const sent = lists.flat().filter((m) => m.senderId === user.id).length;
      if (!alive) return;
      setListings(all.filter((l) => l.ownerId === user.id));
      setBadges(evaluateBadges(user, computeStats(user, all, sent, convs.length)));
    })();
    return () => {
      alive = false;
    };
  }, [user]);

  return { badges, listings };
}
