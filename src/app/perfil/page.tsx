"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { BadgeCheck, Check, ShieldCheck } from "lucide-react";
import { useAuthStore } from "@/lib/auth/auth-store";
import { getListings } from "@/lib/db/storage";
import type { Listing, User } from "@/lib/db/types";
import { BadgeCollection } from "@/components/profile/BadgeCollection";
import { useUserBadges } from "@/components/profile/useUserBadges";
import { AvatarUploader } from "@/components/profile/AvatarUploader";
import { VerifyProfile } from "@/components/profile/VerifyProfile";
import { CountUp } from "@/components/ui/CountUp";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { STATUS_TOKENS } from "@/lib/tokens";
import { VERIFY_STEPS, isVerified, verifiedSteps } from "@/lib/verification";
import { cn } from "@/lib/utils";
import { MobileAccountList } from "@/components/layout/AccountMenu";

const BIO_MAX = 240;

/** (15) 99123-4567 enquanto digita. */
function maskPhone(raw: string) {
  const d = raw.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export default function PerfilPage() {
  const { user, updateProfile } = useAuthStore();
  const [userListings, setUserListings] = useState<Listing[]>([]);
  const { badges } = useUserBadges(user);
  const [isEditing, setIsEditing] = useState(false);
  const [isVerifyOpen, setIsVerifyOpen] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!user) return;
    getListings().then((all) => setUserListings(all.filter((item) => item.ownerId === user.id)));
  }, [user]);

  // Atalhos vindos dos selos e do perfil público
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get("editar") === "1") setIsEditing(true);
    if (q.get("verificar") === "1") setIsVerifyOpen(true);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  if (!user) {
    return (
      <div className="animate-pulse pt-8 flex items-center gap-5" aria-busy="true">
        <div className="w-24 h-24 rounded-full bg-slate-200 dark:bg-slate-800" />
        <div className="h-12 w-72 rounded bg-slate-200 dark:bg-slate-800" />
      </div>
    );
  }

  const verified = isVerified(user);
  const steps = verifiedSteps(user);
  const firstName = user.name.split(" ")[0];
  const kg = Math.round(user.donationsCompleted * 18.5 + userListings.reduce((acc, l) => acc + (l.weightKg || 10), 0));

  return (
    <div>
      <header className="flex flex-col sm:flex-row sm:items-center gap-5 pb-8 border-b border-slate-300 dark:border-slate-700">
        <span className="relative shrink-0 w-fit">
          <img src={user.avatar} alt="" className="w-24 h-24 rounded-full object-cover bg-slate-200 dark:bg-slate-800" />
          {verified && (
            <span
              className="absolute bottom-0 right-0 grid place-items-center w-7 h-7 rounded-full bg-reusa-700 dark:bg-reusa-300 text-white dark:text-reusa-950 ring-4 ring-background"
              title="Perfil verificado"
            >
              <BadgeCheck className="w-4 h-4" />
            </span>
          )}
        </span>
        <div className="flex-1 min-w-0">
          <h1 className="text-5xl font-extrabold leading-[0.95] text-slate-950 dark:text-white">{user.name}</h1>
          <p className="mt-2 text-[15px] text-slate-600 dark:text-slate-400">
            {user.neighborhood}, {user.city}. Nota {user.rating} em {user.reviewCount} avaliações.
          </p>
          <Link
            href={`/usuarios/${user.id}`}
            className="mt-1 inline-block text-sm font-medium text-reusa-700 dark:text-reusa-300 underline underline-offset-4"
          >
            Ver como os outros veem meu perfil
          </Link>
        </div>
        {!isEditing && (
          <div className="flex flex-wrap gap-2">
            {!verified && (
              <Button onClick={() => setIsVerifyOpen(true)}>
                <ShieldCheck className="w-4 h-4" /> Verificar perfil
              </Button>
            )}
            <Button variant="outline" onClick={() => setIsEditing(true)}>
              Editar perfil
            </Button>
          </div>
        )}
      </header>

      <AnimatePresence>
        {toast && (
          <motion.p
            role="status"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-emerald-800 dark:text-emerald-300"
          >
            <Check className="w-4 h-4" strokeWidth={3} /> {toast}
          </motion.p>
        )}
      </AnimatePresence>

      {isEditing ? (
        <ProfileEditor
          user={user}
          onCancel={() => setIsEditing(false)}
          onSave={async (data) => {
            await updateProfile(data);
            setIsEditing(false);
            setToast("Perfil salvo.");
          }}
        />
      ) : (
        <>
          {!verified && (
            <button
              type="button"
              onClick={() => setIsVerifyOpen(true)}
              className="group mt-8 w-full flex items-center gap-4 rounded-xl border border-dashed border-slate-400 dark:border-slate-600 px-4 py-3.5 text-left hover:border-reusa-600 dark:hover:border-reusa-400 hover:bg-white dark:hover:bg-slate-900 transition-colors"
            >
              <ShieldCheck className="w-6 h-6 text-reusa-700 dark:text-reusa-300 shrink-0" />
              <span className="flex-1 min-w-0">
                <span className="block font-semibold text-slate-900 dark:text-slate-100">
                  Verifique seu perfil e ganhe o selo de verificado
                </span>
                <span className="block text-sm text-slate-600 dark:text-slate-400">
                  Quem negocia com você vê que o perfil é real. {steps} de {VERIFY_STEPS.length} etapas feitas.
                </span>
              </span>
              <span className="hidden sm:flex gap-1" aria-hidden>
                {VERIFY_STEPS.map((s, i) => (
                  <span key={s.id} className={cn("w-6 h-1.5 rounded-full", i < steps ? "bg-reusa-600" : "bg-slate-300 dark:bg-slate-700")} />
                ))}
              </span>
            </button>
          )}

          {/* Em telas largas: história e selos à esquerda, anúncios à direita */}
          <div className="mt-8 grid xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] 2xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] gap-x-16 2xl:gap-x-24 gap-y-12 items-start">
            <div className="min-w-0">
              {user.bio && (
                <p className="text-[15px] leading-relaxed text-slate-700 dark:text-slate-300 max-w-prose mb-6">{user.bio}</p>
              )}
              <p className="text-3xl sm:text-4xl font-extrabold font-display leading-tight text-slate-950 dark:text-white max-w-2xl">
                {firstName} já doou {user.donationsCompleted} {user.donationsCompleted === 1 ? "objeto" : "objetos"} e fez{" "}
                {user.deliveriesCompleted} {user.deliveriesCompleted === 1 ? "entrega" : "entregas"}. São cerca de{" "}
                <span className="marca-texto text-lime-950 px-1.5 box-decoration-clone">
                  <CountUp value={kg} /> kg
                </span>{" "}
                que não foram para o lixo.
              </p>
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                Estimativa pelo peso informado nos anúncios e nas doações concluídas.
              </p>

              {badges && <BadgeCollection userId={user.id} badges={badges} mode="own" />}
            </div>

            <section className="min-w-0">
              <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-slate-300 dark:border-slate-700">
                <h2 className="text-3xl font-extrabold text-slate-950 dark:text-white">Anúncios de {firstName}</h2>
                <Link href="/meus-anuncios" className="text-sm font-medium text-reusa-700 dark:text-reusa-300 underline underline-offset-4">
                  Gerenciar
                </Link>
              </div>

              {userListings.length === 0 ? (
                <div className="py-10">
                  <p className="text-[15px] text-slate-700 dark:text-slate-300">
                    Nenhum anúncio ainda. Aquele móvel parado no canto pode ser o primeiro.
                  </p>
                  <Link href="/anunciar" className="inline-block mt-4">
                    <Button>Anunciar um objeto</Button>
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-slate-200 dark:divide-slate-800">
                  {userListings.map((item) => (
                    <li key={item.id}>
                      <Link
                        href={`/explorar/${item.id}`}
                        className="group flex items-center gap-4 py-3 -mx-3 px-3 rounded-lg hover:bg-white dark:hover:bg-slate-900 transition-colors"
                      >
                        <img src={item.photos[0]} alt="" className="w-16 h-12 rounded-md object-cover bg-slate-200 dark:bg-slate-800 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-[15px] font-semibold text-slate-900 dark:text-slate-100 truncate group-hover:underline underline-offset-4">
                            {item.title}
                          </p>
                          <p className="text-sm text-slate-600 dark:text-slate-400">
                            {item.category}, {item.condition.toLowerCase()}
                          </p>
                        </div>
                        <span className="hidden sm:flex items-center gap-2 shrink-0 text-sm text-slate-700 dark:text-slate-300">
                          <span aria-hidden className={`w-2 h-2 rounded-full ${STATUS_TOKENS[item.status]?.dot ?? "bg-slate-400"}`} />
                          {STATUS_TOKENS[item.status]?.label}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}

      <MobileAccountList />

      <VerifyProfile
        isOpen={isVerifyOpen}
        onClose={() => setIsVerifyOpen(false)}
        user={user}
        onSave={async (verification) => {
          await updateProfile({ verification });
        }}
      />
    </div>
  );
}

function ProfileEditor({
  user,
  onSave,
  onCancel,
}: {
  user: User;
  onSave: (data: Partial<User>) => Promise<void>;
  onCancel: () => void;
}) {
  const [avatar, setAvatar] = useState(user.avatar);
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(maskPhone(user.phone));
  const [neighborhood, setNeighborhood] = useState(user.neighborhood);
  const [city, setCity] = useState(user.city);
  const [bio, setBio] = useState(user.bio ?? "");
  const [tried, setTried] = useState(false);
  const [saving, setSaving] = useState(false);

  const phoneDigits = phone.replace(/\D/g, "");
  const phoneChanged = phoneDigits !== user.phone.replace(/\D/g, "");
  const dirty =
    avatar !== user.avatar ||
    name !== user.name ||
    phoneChanged ||
    neighborhood !== user.neighborhood ||
    city !== user.city ||
    bio !== (user.bio ?? "");

  const errors = {
    name: name.trim().length < 3 ? "Escreva seu nome completo." : "",
    phone: phoneDigits.length < 10 ? "Número incompleto. Use DDD + número." : "",
    neighborhood: !neighborhood.trim() ? "Informe o bairro." : "",
    city: !city.trim() ? "Informe a cidade." : "",
  };
  const valid = !Object.values(errors).some(Boolean);

  // Aviso ao sair da página com alterações não salvas
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (!valid) return;
    setSaving(true);
    await onSave({
      avatar,
      name: name.trim(),
      phone,
      neighborhood: neighborhood.trim(),
      city: city.trim(),
      bio: bio.trim(),
      // Número novo precisa ser confirmado de novo
      ...(phoneChanged && user.verification?.phoneAt
        ? { verification: { ...user.verification, phoneAt: undefined } }
        : {}),
    });
    setSaving(false);
  };

  const labelCls = "block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5";
  const err = (msg: string) =>
    tried && msg ? (
      <p role="alert" className="mt-1 text-xs text-rose-700 dark:text-rose-400">
        {msg}
      </p>
    ) : null;

  return (
    <motion.form
      onSubmit={submit}
      noValidate
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="mt-8 grid xl:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-x-16 gap-y-10 max-w-6xl"
    >
      <div>
        <h2 className="text-3xl font-extrabold text-slate-950 dark:text-white">Editar perfil</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          É isso que aparece para quem vê seus anúncios e conversa com você.
        </p>
        <div className="mt-6">
          <AvatarUploader value={avatar} name={name} onChange={setAvatar} />
        </div>
      </div>

      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-5">
          <div>
            <label htmlFor="p-name" className={labelCls}>Nome completo</label>
            <Input id="p-name" value={name} autoComplete="name" onChange={(e) => setName(e.target.value)} />
            {err(errors.name)}
          </div>
          <div>
            <label htmlFor="p-phone" className={labelCls}>WhatsApp</label>
            <Input
              id="p-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="(15) 99123-4567"
              value={phone}
              onChange={(e) => setPhone(maskPhone(e.target.value))}
            />
            {err(errors.phone)}
            {phoneChanged && user.verification?.phoneAt && !errors.phone && (
              <p className="mt-1 text-xs text-kraft-600 dark:text-kraft-300">
                Ao salvar, o número novo precisa ser confirmado de novo na verificação.
              </p>
            )}
          </div>
          <div>
            <label htmlFor="p-bairro" className={labelCls}>Bairro</label>
            <Input id="p-bairro" value={neighborhood} onChange={(e) => setNeighborhood(e.target.value)} />
            {err(errors.neighborhood)}
          </div>
          <div>
            <label htmlFor="p-city" className={labelCls}>Cidade</label>
            <Input id="p-city" value={city} autoComplete="address-level2" onChange={(e) => setCity(e.target.value)} />
            {err(errors.city)}
          </div>
        </div>

        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor="p-bio" className={labelCls}>Sobre você</label>
            <span className={cn("text-xs tabular", bio.length > BIO_MAX - 20 ? "text-kraft-600 dark:text-kraft-300" : "text-slate-500 dark:text-slate-400")}>
              {bio.length}/{BIO_MAX}
            </span>
          </div>
          <textarea
            id="p-bio"
            value={bio}
            maxLength={BIO_MAX}
            onChange={(e) => setBio(e.target.value)}
            rows={4}
            placeholder="Conte o que costuma doar, o que está procurando e quando costuma estar em casa para retiradas."
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-[15px] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus-visible:outline-none focus-visible:border-reusa-700 focus-visible:ring-1 focus-visible:ring-reusa-700 dark:focus-visible:border-reusa-300 dark:focus-visible:ring-reusa-300"
          />
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-400">
          O e-mail <strong className="text-slate-900 dark:text-slate-100">{user.email}</strong> é usado para entrar e não aparece no perfil.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Button type="submit" isLoading={saving} disabled={!dirty}>
            Salvar perfil
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              if (!dirty || confirm("Descartar as alterações?")) onCancel();
            }}
          >
            Cancelar
          </Button>
          {!dirty && <span className="text-sm text-slate-500 dark:text-slate-400">Nenhuma alteração ainda.</span>}
        </div>
      </div>
    </motion.form>
  );
}
