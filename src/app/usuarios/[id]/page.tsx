"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, BadgeCheck, Check, Circle, Star } from "lucide-react";
import { useAuthStore } from "@/lib/auth/auth-store";
import { getUserById, getUserReviews } from "@/lib/db/storage";
import type { User, UserReview } from "@/lib/db/types";
import { BadgeCollection } from "@/components/profile/BadgeCollection";
import { useUserBadges } from "@/components/profile/useUserBadges";
import { ConditionTag } from "@/components/ui/ConditionTag";
import { STATUS_TOKENS } from "@/lib/tokens";
import { cn, formatDistance } from "@/lib/utils";
import { isVerified } from "@/lib/verification";

const monthYear = (iso: string) =>
  new Date(iso).toLocaleDateString("pt-BR", { month: "long", year: "numeric" });

function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`Nota ${value.toLocaleString("pt-BR")} de 5`}>
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, value - i));
        return (
          <span key={i} className="relative inline-block" style={{ width: size, height: size }} aria-hidden>
            <Star className="absolute inset-0 text-slate-300 dark:text-slate-700" style={{ width: size, height: size }} fill="currentColor" strokeWidth={0} />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star className="text-kraft-400" style={{ width: size, height: size }} fill="currentColor" strokeWidth={0} />
            </span>
          </span>
        );
      })}
    </span>
  );
}

export default function PublicProfilePage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;
  const { user: me } = useAuthStore();

  const [person, setPerson] = useState<User | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [reviews, setReviews] = useState<UserReview[]>([]);
  const { badges, listings } = useUserBadges(person);

  useEffect(() => {
    if (!id) return;
    getUserById(id).then((u) => {
      if (!u) return setNotFound(true);
      setPerson(u);
      getUserReviews(u.id).then(setReviews);
    });
  }, [id]);

  const signals = useMemo(() => {
    if (!person) return [];
    const months = (Date.now() - new Date(person.createdAt).getTime()) / (1000 * 60 * 60 * 24 * 30);
    const v = person.verification ?? {};
    return [
      { ok: !!v.phoneAt, label: "Telefone confirmado por SMS" },
      { ok: !!v.emailAt, label: "E-mail confirmado" },
      { ok: !!(person.avatar && person.bio?.trim()), label: "Perfil completo, com foto e apresentação" },
      { ok: person.rating >= 4.5 && person.reviewCount >= 3, label: "Nota 4,5 ou mais em pelo menos 3 avaliações" },
      { ok: person.donationsCompleted + person.deliveriesCompleted > 0, label: "Já concluiu doações ou retiradas" },
      { ok: months >= 6, label: "Mais de 6 meses no ReCiclo" },
    ];
  }, [person]);

  if (notFound) {
    return (
      <div className="py-24 max-w-sm">
        <h1 className="text-4xl font-extrabold text-slate-950 dark:text-white">Perfil não encontrado</h1>
        <p className="mt-2 text-[15px] text-slate-600 dark:text-slate-400">
          A conta pode ter sido encerrada. Volte e escolha outro anúncio.
        </p>
        <Link href="/explorar" className="mt-5 inline-block text-sm font-semibold text-reusa-700 dark:text-reusa-300 underline underline-offset-4">
          Ir para o Explorar
        </Link>
      </div>
    );
  }

  if (!person) {
    return (
      <div className="animate-pulse pt-12" aria-busy="true">
        <div className="flex items-center gap-5">
          <div className="w-28 h-28 rounded-full bg-slate-200 dark:bg-slate-800" />
          <div className="space-y-3 flex-1">
            <div className="h-10 w-1/2 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-4 w-1/3 rounded bg-slate-200 dark:bg-slate-800" />
          </div>
        </div>
      </div>
    );
  }

  const isMe = me?.id === person.id;
  const firstName = person.name.split(" ")[0];
  const verified = isVerified(person);
  const okCount = signals.filter((s) => s.ok).length;
  const active = listings.filter((l) => l.status === "disponivel" || l.status === "reservado");

  return (
    <div>
      <button
        type="button"
        onClick={() => (window.history.length > 1 ? router.back() : router.push("/explorar"))}
        className="hidden sm:inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
      >
        <ArrowLeft className="w-4 h-4" /> Voltar
      </button>

      {isMe && (
        <p className="mt-4 rounded-lg bg-lime-100 dark:bg-lime-950/40 text-lime-950 dark:text-lime-200 px-4 py-3 text-sm">
          É assim que as outras pessoas veem o seu perfil.{" "}
          <Link href="/perfil?editar=1" className="font-semibold underline underline-offset-4">
            Editar perfil
          </Link>
        </p>
      )}

      <header className="mt-6 flex flex-col sm:flex-row sm:items-center gap-5 pb-8 border-b border-slate-300 dark:border-slate-700">
        <span className="relative shrink-0 w-fit">
          <img src={person.avatar} alt="" className="w-28 h-28 rounded-full object-cover" />
          {verified && (
            <span
              className="absolute bottom-1 right-1 grid place-items-center w-8 h-8 rounded-full bg-reusa-700 dark:bg-reusa-300 text-white dark:text-reusa-950 ring-4 ring-background"
              title="Perfil verificado"
            >
              <BadgeCheck className="w-5 h-5" />
            </span>
          )}
        </span>
        <div className="min-w-0">
          <h1 className="text-5xl font-extrabold leading-[0.95] text-slate-950 dark:text-white">{person.name}</h1>
          <p className="mt-2 text-[15px] text-slate-600 dark:text-slate-400">
            {person.neighborhood}, {person.city} · No ReCiclo desde {monthYear(person.createdAt)}
          </p>
          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px]">
            <Stars value={person.rating} />
            <span className="font-semibold text-slate-900 dark:text-slate-100 tabular">
              {person.rating.toLocaleString("pt-BR", { minimumFractionDigits: 1 })}
            </span>
            <span className="text-slate-600 dark:text-slate-400">
              em {person.reviewCount} {person.reviewCount === 1 ? "avaliação" : "avaliações"}
            </span>
          </p>
        </div>
      </header>

      <p className="mt-6 text-2xl sm:text-3xl font-extrabold font-display leading-tight text-slate-950 dark:text-white max-w-3xl">
        {firstName} já doou {person.donationsCompleted} {person.donationsCompleted === 1 ? "objeto" : "objetos"}, fez{" "}
        {person.deliveriesCompleted} {person.deliveriesCompleted === 1 ? "retirada ou entrega" : "retiradas e entregas"} e tem{" "}
        {active.length} {active.length === 1 ? "anúncio ativo" : "anúncios ativos"}.
      </p>

      <div className="mt-10 grid lg:grid-cols-[minmax(0,1fr)_300px] 2xl:grid-cols-[minmax(0,1fr)_380px] gap-x-12 2xl:gap-x-20 gap-y-10 items-start">
        <div className="min-w-0">
          {person.bio && (
            <section>
              <h2 className="text-2xl font-extrabold text-slate-950 dark:text-white">Sobre {firstName}</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300 max-w-prose">{person.bio}</p>
            </section>
          )}

          <section className={cn(person.bio && "mt-10")}>
            <h2 className="text-2xl font-extrabold text-slate-950 dark:text-white">Anúncios de {firstName}</h2>
            {active.length === 0 ? (
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Nenhum anúncio ativo agora.</p>
            ) : (
              <ul className="mt-4 grid grid-cols-2 sm:grid-cols-3 2xl:grid-cols-4 min-[2200px]:grid-cols-5 gap-x-4 gap-y-7">
                {active.map((l) => (
                  <li key={l.id}>
                    <Link href={`/explorar/${l.id}`} className="group block">
                      <span className="relative block">
                        <span className="block aspect-[4/3] overflow-hidden rounded-lg bg-slate-200 dark:bg-slate-800">
                          <img
                            src={l.photos[0]}
                            alt=""
                            loading="lazy"
                            className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.045]"
                          />
                        </span>
                        <ConditionTag
                          condition={l.condition}
                          className="absolute -bottom-3 left-2 origin-[10px_50%] group-hover:animate-tag-swing"
                        />
                      </span>
                      <span className="mt-5 block text-[15px] font-semibold leading-snug text-slate-900 dark:text-slate-100 line-clamp-2 group-hover:underline underline-offset-4">
                        {l.title}
                      </span>
                      <span className="text-sm text-slate-600 dark:text-slate-400">
                        {l.status === "reservado" ? STATUS_TOKENS.reservado.label : `${l.neighborhood}, a ${formatDistance(l.distanceKm ?? 2.5)}`}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="mt-12">
            <h2 className="text-2xl font-extrabold text-slate-950 dark:text-white">O que dizem sobre {firstName}</h2>
            {reviews.length === 0 ? (
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                Ainda sem avaliações escritas. A nota aparece depois da primeira doação ou retirada.
              </p>
            ) : (
              <ul className="mt-4 grid 2xl:grid-cols-2 gap-x-12 [&>li]:border-b [&>li]:border-slate-200 dark:[&>li]:border-slate-800">
                {reviews.map((r) => (
                  <li key={r.id} className="py-5 flex gap-3">
                    <Link href={`/usuarios/${r.authorId}`} className="shrink-0" aria-label={`Ver perfil de ${r.authorName}`}>
                      <img src={r.authorAvatar} alt="" className="w-10 h-10 rounded-full object-cover bg-slate-200 dark:bg-slate-800" />
                    </Link>
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-x-2 text-sm">
                        <Link href={`/usuarios/${r.authorId}`} className="font-semibold text-slate-900 dark:text-slate-100 hover:underline underline-offset-4">
                          {r.authorName}
                        </Link>
                        <Stars value={r.rating} size={13} />
                        <span className="text-slate-500 dark:text-slate-400">
                          {new Date(r.createdAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" })}
                        </span>
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {r.role === "doou" ? `${firstName} doou` : `${firstName} recebeu`}: {r.itemTitle}
                      </p>
                      <p className="mt-1.5 text-[15px] leading-relaxed text-slate-800 dark:text-slate-200">{r.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="order-first lg:order-none lg:sticky lg:top-8 space-y-10">
          <section aria-labelledby="confianca">
            <div className="flex items-baseline justify-between">
              <h2 id="confianca" className="text-2xl font-extrabold text-slate-950 dark:text-white">
                Sinais de confiança
              </h2>
              <span className="text-sm tabular text-slate-600 dark:text-slate-400">
                {okCount} de {signals.length}
              </span>
            </div>
            <ul className="mt-3 space-y-2.5">
              {signals.map((s) => (
                <li key={s.label} className="flex items-start gap-2.5 text-sm">
                  {s.ok ? (
                    <span className="mt-0.5 grid place-items-center w-5 h-5 rounded-full bg-reusa-700 dark:bg-reusa-300 text-white dark:text-reusa-950 shrink-0">
                      <Check className="w-3 h-3" strokeWidth={3.5} />
                    </span>
                  ) : (
                    <Circle className="mt-0.5 w-5 h-5 text-slate-300 dark:text-slate-600 shrink-0" strokeDasharray="3 3" />
                  )}
                  <span className={s.ok ? "text-slate-900 dark:text-slate-100" : "text-slate-500 dark:text-slate-400"}>
                    {s.label}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
              Combine sempre pelo chat do ReCiclo e prefira retirar em lugar movimentado.
            </p>
          </section>

          {badges && (
            <div className="-mt-10">
              <BadgeCollection userId={person.id} badges={badges} mode="public" />
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
