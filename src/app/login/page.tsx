"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, Loader2, Mail, Moon, Sun } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { CycleLoop, LoopItem } from "@/components/auth/CycleLoop";
import { useAuthStore } from "@/lib/auth/auth-store";
import { useTheme } from "@/components/theme/ThemeProvider";
import { getListings, getUsers } from "@/lib/db/storage";
import { SEED_LISTINGS, SEED_USERS } from "@/lib/db/seed";
import type { User } from "@/lib/db/types";
import { cn } from "@/lib/utils";

const LAST_LOGIN_KEY = "reciclo_ultimo_login";
const ease = [0.22, 1, 0.36, 1] as const;

type View = "login" | "recover" | "recover-sent";
type Status = "idle" | "loading" | "success";

const firstName = (name: string) => name.split(" ")[0];

function readLastLogin(): string | null {
  try {
    return localStorage.getItem(LAST_LOGIN_KEY);
  } catch {
    return null;
  }
}

function LoginScreen() {
  const router = useRouter();
  const redirectPath = useSearchParams().get("redirect") || "/explorar";
  const { login, switchUser } = useAuthStore();
  const { theme, toggleTheme } = useTheme();
  const reduceMotion = useReducedMotion();
  const shake = useAnimationControls();

  const [users, setUsers] = useState<User[]>(SEED_USERS);
  const [loopItems, setLoopItems] = useState<LoopItem[]>([]);
  const [waitingCount, setWaitingCount] = useState<number | null>(null);
  const [lastUser, setLastUser] = useState<User | null>(null);

  const [view, setView] = useState<View>("login");
  const [status, setStatus] = useState<Status>("idle");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [keepConnected, setKeepConnected] = useState(true);
  const [error, setError] = useState("");
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const typingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    getUsers().then((list) => {
      setUsers(list);
      const lastId = readLastLogin();
      setLastUser(list.find((u) => u.id === lastId) ?? null);
    });
    getListings().then((all) => {
      const available = all.filter((l) => l.status === "disponivel");
      setWaitingCount(available.length);
      setLoopItems(
        (available.length ? available : SEED_LISTINGS).slice(0, 9).map((l) => ({
          id: l.id,
          title: l.title,
          photo: l.photos[0],
          neighborhood: l.neighborhood,
        }))
      );
    });
    return () => {
      if (typingRef.current) clearInterval(typingRef.current);
    };
  }, []);

  // Reconhece a conta enquanto a pessoa digita o e-mail.
  const recognized = useMemo(
    () => users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase()) ?? null,
    [users, email]
  );

  const finishLogin = (user: User) => {
    try {
      localStorage.setItem(LAST_LOGIN_KEY, user.id);
    } catch {}
    setStatus("success");
    setTimeout(() => router.push(redirectPath), reduceMotion ? 200 : 900);
  };

  const submit = async (mail: string, pass: string) => {
    setError("");
    setStatus("loading");
    const res = await login(mail, pass, keepConnected);
    if (res.success) {
      const user = (await getUsers()).find((u) => u.email.toLowerCase() === mail.trim().toLowerCase());
      if (user) return finishLogin(user);
    }
    setStatus("idle");
    setError(
      users.some((u) => u.email.toLowerCase() === mail.trim().toLowerCase())
        ? "Senha incorreta. Nas contas de teste a senha é 123."
        : "Não achamos nenhuma conta com esse e-mail."
    );
    if (!reduceMotion) shake.start({ x: [0, -10, 9, -6, 4, 0], transition: { duration: 0.42 } });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (status !== "idle") return;
    submit(email, password);
  };

  // A etiqueta "digita" o e-mail no campo e entra sozinha.
  const enterAs = (user: User) => {
    if (status !== "idle") return;
    if (typingRef.current) clearInterval(typingRef.current);
    setError("");
    setView("login");
    const pass = user.password ?? "123";
    if (reduceMotion) {
      setEmail(user.email);
      setPassword(pass);
      submit(user.email, pass);
      return;
    }
    setPassword("");
    let i = 0;
    typingRef.current = setInterval(() => {
      i++;
      setEmail(user.email.slice(0, i));
      if (i >= user.email.length) {
        clearInterval(typingRef.current!);
        setPassword(pass);
        setTimeout(() => submit(user.email, pass), 260);
      }
    }, 22);
  };

  const continueAs = async (user: User) => {
    setStatus("loading");
    await switchUser(user.id);
    finishLogin(user);
  };

  const sendRecovery = (e: React.FormEvent) => {
    e.preventDefault();
    setView("recover-sent");
  };

  const busy = status !== "idle";
  const greetingUser = status === "success" ? recognized ?? lastUser : recognized;

  return (
    <div className="relative min-h-screen grid lg:grid-cols-[1.08fr_1fr]">
      {/* Lado da marca: a esteira infinita de objetos */}
      <section className="relative overflow-hidden bg-reusa-950 text-white px-6 pt-6 pb-8 sm:px-10 lg:p-12 xl:p-16 flex flex-col lg:justify-between gap-8">
        <div className="flex justify-center lg:justify-start">
          <Logo size="lg" variant="mark-and-text" href={false} tone="onDark" className="lg:hidden" />
          <Logo size="xl" variant="mark-and-text" href={false} tone="onDark" className="hidden lg:inline-flex" />
        </div>

        <div className="max-w-xl mx-auto lg:mx-0 text-center lg:text-left">
          <motion.h1
            initial={{ opacity: 0, y: reduceMotion ? 0 : 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease }}
            className="text-[2.1rem] sm:text-5xl xl:text-[4.2rem] font-extrabold leading-[0.95] tracking-tight [font-stretch:118%]"
          >
            Nada se perde.
            <br />
            <span className="text-lime-400">Tudo muda de casa.</span>
          </motion.h1>
          <p className="mt-4 text-base sm:text-lg text-slate-300 max-w-md hidden sm:block">
            O que sobra na sua casa faz falta em outra, às vezes na mesma rua.
          </p>
        </div>

        <div className="hidden sm:block max-w-xl w-full">
          <CycleLoop items={loopItems} />
        </div>

        <p className="text-sm text-slate-400 hidden lg:block tabular-nums">
          Sorocaba e região
          {waitingCount !== null && (
            <>
              {" · "}
              <span className="text-white font-medium">{waitingCount} objetos</span> esperando dono agora
            </>
          )}
        </p>
      </section>

      {/* Lado do formulário */}
      <section className="lg:relative flex flex-col px-5 pt-2 pb-8 sm:px-10 sm:py-8">
        {/* No celular o botão de tema sobe para o canto do topo verde, ao lado do logo */}
        <div className="absolute top-4 right-3 z-10 sm:top-6 sm:right-6 lg:static lg:flex lg:justify-end">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Usar tema claro" : "Usar tema escuro"}
            className="w-10 h-10 grid place-items-center rounded-full transition-colors text-slate-200 hover:bg-white/10 lg:text-slate-600 lg:dark:text-slate-300 lg:hover:bg-slate-200/70 lg:dark:hover:bg-slate-800"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={theme}
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>

        <div className="flex-1 flex flex-col justify-center w-full max-w-[400px] mx-auto py-6">
          <AnimatePresence mode="wait" initial={false}>
            {view === "login" ? (
              <motion.div
                key="login"
                initial={{ opacity: 0, x: reduceMotion ? 0 : -24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: reduceMotion ? 0 : -24 }}
                transition={{ duration: 0.3, ease }}
              >
                {lastUser && status === "idle" && !email && (
                  <motion.button
                    type="button"
                    onClick={() => continueAs(lastUser)}
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={reduceMotion ? undefined : { y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    className="group mb-8 w-full flex items-center gap-3 p-3 pr-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-left hover:border-reusa-600 dark:hover:border-reusa-400 transition-colors"
                  >
                    <img src={lastUser.avatar} alt="" className="w-11 h-11 rounded-full object-cover" />
                    <span className="flex-1 min-w-0">
                      <span className="block text-xs text-slate-500 dark:text-slate-400">Você entrou por aqui da última vez</span>
                      <span className="block font-semibold text-slate-900 dark:text-slate-100 truncate">
                        Continuar como {firstName(lastUser.name)}
                      </span>
                    </span>
                    <ArrowRight className="w-5 h-5 text-reusa-700 dark:text-reusa-300 transition-transform group-hover:translate-x-1" />
                  </motion.button>
                )}

                <h2 className="text-4xl font-extrabold tracking-tight text-slate-950 dark:text-white [font-stretch:112%]">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={greetingUser?.id ?? "entrar"}
                      initial={{ opacity: 0, y: reduceMotion ? 0 : 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: reduceMotion ? 0 : -10 }}
                      transition={{ duration: 0.22 }}
                      className="block"
                    >
                      {greetingUser ? `Oi, ${firstName(greetingUser.name)}.` : "Entrar"}
                    </motion.span>
                  </AnimatePresence>
                </h2>
                <p className="mt-2 text-[15px] text-slate-600 dark:text-slate-400 min-h-[1.5em]">
                  {status === "success" ? (
                    "Abrindo o que tem perto de você…"
                  ) : greetingUser ? (
                    `${greetingUser.neighborhood}, ${greetingUser.city}. Agora só falta a senha.`
                  ) : (
                    <>
                      Ainda não tem conta?{" "}
                      <Link
                        href="/cadastro"
                        className="font-semibold text-reusa-700 dark:text-reusa-300 underline underline-offset-4 decoration-2 decoration-lime-400"
                      >
                        Criar uma agora
                      </Link>
                    </>
                  )}
                </p>

                <motion.form animate={shake} onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5">
                      E-mail
                    </label>
                    <div className="relative">
                      <AnimatePresence>
                        {recognized && (
                          <motion.img
                            key={recognized.id}
                            src={recognized.avatar}
                            alt=""
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            transition={{ type: "spring", stiffness: 500, damping: 26 }}
                            className="absolute left-2.5 top-1/2 -mt-[14px] w-7 h-7 rounded-full object-cover ring-2 ring-lime-400"
                          />
                        )}
                      </AnimatePresence>
                      <input
                        id="email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        autoFocus
                        required
                        disabled={busy}
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setError("");
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && recognized && !password) {
                            e.preventDefault();
                            passwordRef.current?.focus();
                          }
                        }}
                        placeholder="voce@exemplo.com"
                        className={cn(
                          "w-full h-12 rounded-lg border bg-white dark:bg-slate-900 px-3.5 text-[15px] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-[padding,border-color] duration-200 focus:outline-none focus:border-reusa-700 focus:ring-1 focus:ring-reusa-700 dark:focus:border-reusa-300 dark:focus:ring-reusa-300 disabled:opacity-70",
                          recognized && "pl-12",
                          error && !recognized ? "border-rose-600" : "border-slate-300 dark:border-slate-700"
                        )}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="password" className="text-sm font-medium text-slate-800 dark:text-slate-200">
                        Senha
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setRecoveryEmail(email);
                          setView("recover");
                        }}
                        className="text-sm text-slate-600 dark:text-slate-400 underline underline-offset-4 hover:text-slate-950 dark:hover:text-white"
                      >
                        Esqueci a senha
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        ref={passwordRef}
                        id="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        required
                        disabled={busy}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setError("");
                        }}
                        onKeyUp={(e) => setCapsLock(e.getModifierState("CapsLock"))}
                        onBlur={() => setCapsLock(false)}
                        className={cn(
                          "w-full h-12 rounded-lg border bg-white dark:bg-slate-900 pl-3.5 pr-12 text-[15px] text-slate-900 dark:text-slate-100 focus:outline-none focus:border-reusa-700 focus:ring-1 focus:ring-reusa-700 dark:focus:border-reusa-300 dark:focus:ring-reusa-300 disabled:opacity-70",
                          error && recognized ? "border-rose-600" : "border-slate-300 dark:border-slate-700"
                        )}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? "Esconder senha" : "Mostrar senha"}
                        aria-pressed={showPassword}
                        className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 grid place-items-center rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-white"
                      >
                        {showPassword ? <EyeOff className="w-[18px] h-[18px]" /> : <Eye className="w-[18px] h-[18px]" />}
                      </button>
                    </div>
                    <AnimatePresence>
                      {capsLock && (
                        <motion.p
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="text-xs text-kraft-600 dark:text-kraft-300 overflow-hidden pt-1.5"
                        >
                          O Caps Lock está ligado.
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  <AnimatePresence>
                    {error && (
                      <motion.p
                        role="alert"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="text-sm text-rose-700 dark:text-rose-400 overflow-hidden"
                      >
                        {error}
                      </motion.p>
                    )}
                  </AnimatePresence>

                  <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer select-none w-fit">
                    <input
                      type="checkbox"
                      checked={keepConnected}
                      onChange={(e) => setKeepConnected(e.target.checked)}
                      className="h-4 w-4 accent-reusa-700"
                    />
                    Continuar conectado neste aparelho
                  </label>

                  <motion.button
                    type="submit"
                    disabled={busy}
                    whileTap={busy ? undefined : { scale: 0.98 }}
                    className={cn(
                      "relative w-full h-12 rounded-lg font-semibold text-[15px] overflow-hidden transition-colors",
                      status === "success"
                        ? "bg-lime-400 text-lime-950"
                        : "bg-reusa-700 text-white hover:bg-reusa-800 dark:bg-reusa-300 dark:text-reusa-950 dark:hover:bg-reusa-200"
                    )}
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={status}
                        initial={{ y: 16, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -16, opacity: 0 }}
                        transition={{ duration: 0.18 }}
                        className="flex items-center justify-center gap-2"
                      >
                        {status === "idle" && (
                          <>
                            Entrar <ArrowRight className="w-[18px] h-[18px]" />
                          </>
                        )}
                        {status === "loading" && (
                          <>
                            <Loader2 className="w-[18px] h-[18px] animate-spin" /> Conferindo
                          </>
                        )}
                        {status === "success" && (
                          <>
                            <Check className="w-[18px] h-[18px]" strokeWidth={3} /> Tudo certo
                          </>
                        )}
                      </motion.span>
                    </AnimatePresence>
                  </motion.button>
                </motion.form>
              </motion.div>
            ) : (
              <motion.div
                key="recover"
                initial={{ opacity: 0, x: reduceMotion ? 0 : 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: reduceMotion ? 0 : 24 }}
                transition={{ duration: 0.3, ease }}
              >
                <button
                  type="button"
                  onClick={() => setView("login")}
                  className="inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                >
                  <ArrowLeft className="w-4 h-4" /> Voltar para o login
                </button>

                {view === "recover" ? (
                  <form onSubmit={sendRecovery} className="mt-6">
                    <h2 className="text-4xl font-extrabold tracking-tight text-slate-950 dark:text-white [font-stretch:112%]">
                      Nova senha
                    </h2>
                    <p className="mt-2 text-[15px] text-slate-600 dark:text-slate-400">
                      Mandamos um link para o seu e-mail. Ele vale por 30 minutos.
                    </p>
                    <label htmlFor="recovery" className="block mt-8 text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5">
                      E-mail da conta
                    </label>
                    <input
                      id="recovery"
                      type="email"
                      required
                      autoFocus
                      value={recoveryEmail}
                      onChange={(e) => setRecoveryEmail(e.target.value)}
                      placeholder="voce@exemplo.com"
                      className="w-full h-12 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-[15px] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-reusa-700 focus:ring-1 focus:ring-reusa-700 dark:focus:border-reusa-300 dark:focus:ring-reusa-300"
                    />
                    <button
                      type="submit"
                      className="mt-5 w-full h-12 rounded-lg font-semibold text-[15px] bg-reusa-700 text-white hover:bg-reusa-800 dark:bg-reusa-300 dark:text-reusa-950 dark:hover:bg-reusa-200 transition-colors"
                    >
                      Enviar link
                    </button>
                  </form>
                ) : (
                  <div className="mt-6" role="status">
                    <motion.div
                      initial={{ scale: 0.6, rotate: -12, opacity: 0 }}
                      animate={{ scale: 1, rotate: -4, opacity: 1 }}
                      transition={{ type: "spring", stiffness: 380, damping: 18 }}
                      className="w-14 h-14 rounded-xl bg-lime-400 text-lime-950 grid place-items-center"
                    >
                      <Mail className="w-7 h-7" />
                    </motion.div>
                    <h2 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-950 dark:text-white [font-stretch:112%]">
                      Confira seu e-mail
                    </h2>
                    <p className="mt-2 text-[15px] text-slate-600 dark:text-slate-400">
                      Se existir uma conta com <strong className="text-slate-900 dark:text-slate-100">{recoveryEmail}</strong>,
                      o link para criar uma senha nova já está a caminho. Olhe também a caixa de spam.
                    </p>
                    <button
                      type="button"
                      onClick={() => setView("recover")}
                      className="mt-6 text-sm font-semibold text-reusa-700 dark:text-reusa-300 underline underline-offset-4"
                    >
                      Não chegou? Enviar de novo
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Contas de teste penduradas como etiquetas de doação */}
          <div className="mt-12">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Contas de teste</p>
            <p className="text-sm text-slate-600 dark:text-slate-400"><span className="lg:hidden">Toque</span><span className="hidden lg:inline">Clique</span> numa etiqueta e o login se preenche sozinho.</p>
            <ul className="mt-4 flex flex-wrap gap-x-3 gap-y-4">
              {users.slice(0, 4).map((u, i) => (
                <li key={u.id}>
                  <AccountTag user={u} index={i} disabled={busy} onPick={() => enterAs(u)} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}

const TAG_TILT = [-3, 2, -1.5, 3];

function AccountTag({
  user,
  index,
  disabled,
  onPick,
}: {
  user: User;
  index: number;
  disabled: boolean;
  onPick: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const tilt = TAG_TILT[index % TAG_TILT.length];
  const notch = 12;
  const shape: React.CSSProperties = {
    clipPath: `polygon(${notch}px 0, 100% 0, 100% 100%, ${notch}px 100%, 0 50%)`,
    WebkitMaskImage: `radial-gradient(circle at ${notch}px 50%, transparent 3.5px, #000 4px)`,
    maskImage: `radial-gradient(circle at ${notch}px 50%, transparent 3.5px, #000 4px)`,
  };

  return (
    <motion.button
      type="button"
      onClick={onPick}
      disabled={disabled}
      aria-label={`Entrar como ${user.name}`}
      initial={{ opacity: 0, y: reduceMotion ? 0 : 14, rotate: tilt }}
      animate={{ opacity: 1, y: 0, rotate: tilt }}
      transition={{ delay: reduceMotion ? 0 : 0.35 + index * 0.07, type: "spring", stiffness: 300, damping: 20 }}
      whileHover={
        reduceMotion || disabled
          ? undefined
          : { rotate: [tilt, tilt - 7, tilt + 4, tilt], y: -3, transition: { duration: 0.55, ease: "easeInOut" } }
      }
      whileTap={disabled ? undefined : { scale: 0.95 }}
      style={{ transformOrigin: "6px 50%" }}
      className="block [filter:drop-shadow(0_1px_1px_rgba(61,44,28,0.35))] disabled:opacity-60"
    >
      <span style={shape} className="flex items-center gap-2 bg-kraft-300 text-kraft-900 pl-[22px] pr-3.5 py-1.5">
        <img src={user.avatar} alt="" className="w-6 h-6 rounded-full object-cover" />
        <span className="text-left leading-tight">
          <span className="block text-sm font-bold">{firstName(user.name)}</span>
          <span className="block text-[11px] opacity-75 max-w-[9rem] truncate">{user.neighborhood}</span>
        </span>
      </span>
    </motion.button>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <LoginScreen />
    </Suspense>
  );
}
