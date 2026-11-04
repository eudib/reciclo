"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { createUser } from "@/lib/db/storage";
import { useAuthStore } from "@/lib/auth/auth-store";
import { Logo } from "@/components/ui/Logo";

export default function CadastroPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [cep, setCep] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [city, setCity] = useState("Sorocaba");
  const [state, setState] = useState("SP");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Consulta automática de CEP
  const handleCepChange = async (val: string) => {
    const cleanCep = val.replace(/\D/g, "");
    if (cleanCep.length <= 5) {
      setCep(cleanCep);
    } else {
      setCep(`${cleanCep.slice(0, 5)}-${cleanCep.slice(5, 8)}`);
    }

    if (cleanCep.length === 8) {
      try {
        const res = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
        const data = await res.json();
        if (!data.erro) {
          if (data.bairro) setNeighborhood(data.bairro);
          if (data.localidade) setCity(data.localidade);
          if (data.uf) setState(data.uf);
        }
      } catch {
        // Fallback gracioso
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name || !email || !password || !phone || !cep || !neighborhood) {
      setError("Preencha nome, e-mail, senha, WhatsApp, CEP e bairro para criar a conta.");
      return;
    }

    setIsLoading(true);
    try {
      const avatarUrl = `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80`;
      await createUser({
        name,
        email,
        password,
        phone,
        cep,
        neighborhood,
        city,
        state,
        avatar: avatarUrl,
        bio: "",
      });
      await useAuthStore.getState().refreshUser();

      router.push("/explorar");
    } catch (err: any) {
      setError(err.message || "Erro ao realizar cadastro.");
    } finally {
      setIsLoading(false);
    }
  };

  const labelCls = "block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5";

  return (
    <div className="min-h-screen px-4 py-10 sm:py-16">
      <div className="w-full max-w-lg mx-auto">
        <Logo size="md" variant="mark-and-text" href="/login" />

        <h1 className="mt-10 text-5xl font-extrabold leading-[0.95] text-slate-950 dark:text-white">
          Criar conta
        </h1>
        <p className="mt-3 text-[15px] text-slate-600 dark:text-slate-400 max-w-md">
          Seu bairro aparece nos anúncios para as pessoas saberem a distância. O endereço
          completo só é compartilhado quando você aceita uma retirada.
        </p>

        <form className="mt-10 space-y-5" onSubmit={handleSubmit} noValidate>
          {error && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200 text-sm"
            >
              {error}
            </div>
          )}

          <div>
            <label htmlFor="name" className={labelCls}>Nome completo</label>
            <Input
              id="name"
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="email" className={labelCls}>E-mail</label>
              <Input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="password" className={labelCls}>Senha</label>
              <Input
                id="password"
                type="password"
                required
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Pelo menos 6 caracteres"
              />
            </div>
          </div>

          <div>
            <label htmlFor="phone" className={labelCls}>WhatsApp</label>
            <Input
              id="phone"
              type="tel"
              required
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="(15) 99999-9999"
            />
          </div>

          <fieldset className="pt-4 border-t border-slate-300 dark:border-slate-700">
            <legend className="sr-only">Endereço</legend>
            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-3 sm:col-span-1">
                <label htmlFor="cep" className={labelCls}>CEP</label>
                <Input
                  id="cep"
                  type="text"
                  inputMode="numeric"
                  required
                  autoComplete="postal-code"
                  value={cep}
                  onChange={(e) => handleCepChange(e.target.value)}
                  placeholder="18000-000"
                  maxLength={9}
                />
              </div>
              <div className="col-span-3 sm:col-span-2">
                <label htmlFor="bairro" className={labelCls}>Bairro</label>
                <Input
                  id="bairro"
                  type="text"
                  required
                  value={neighborhood}
                  onChange={(e) => setNeighborhood(e.target.value)}
                />
              </div>
              <div className="col-span-2">
                <label htmlFor="city" className={labelCls}>Cidade</label>
                <Input id="city" type="text" value={city} onChange={(e) => setCity(e.target.value)} />
              </div>
              <div>
                <label htmlFor="uf" className={labelCls}>UF</label>
                <Input
                  id="uf"
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value.toUpperCase())}
                  maxLength={2}
                />
              </div>
            </div>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Digite o CEP e preenchemos bairro e cidade para você.
            </p>
          </fieldset>

          <Button type="submit" size="lg" isLoading={isLoading} className="w-full">
            Criar conta
          </Button>
        </form>

        <p className="mt-6 text-[15px] text-slate-600 dark:text-slate-400">
          Já tem conta?{" "}
          <Link
            href="/login"
            className="font-semibold text-reusa-700 dark:text-reusa-300 underline underline-offset-4"
          >
            Entrar
          </Link>
        </p>
      </div>
    </div>
  );
}
