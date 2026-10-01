import type { User } from "@/lib/db/types";

export type VerifyStep = "phone" | "email";

export const VERIFY_STEPS: { id: VerifyStep; label: string; key: keyof NonNullable<User["verification"]> }[] = [
  { id: "phone", label: "Telefone", key: "phoneAt" },
  { id: "email", label: "E-mail", key: "emailAt" },
];

export function verifiedSteps(user: Pick<User, "verification">): number {
  return VERIFY_STEPS.filter((s) => !!user.verification?.[s.key]).length;
}

/** Verificado = telefone e e-mail confirmados. */
export function isVerified(user: Pick<User, "verification">): boolean {
  return verifiedSteps(user) === VERIFY_STEPS.length;
}

/** Código de 6 dígitos para a confirmação. */
export function makeCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}
