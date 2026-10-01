import type { Config } from "tailwindcss";

/*
 * Paleta tirada da logo do ReCiclo (public/logo.png):
 * verde-escuro #18783C (ação), verde-folha #3C903C, verde-broto #A8CC54
 * (destaque) e o grafite esverdeado #303C3C do nome "ReCiclo".
 * A etiqueta de laudo continua em papel kraft, que é papel reciclado.
 * As escalas `reusa`, `lime` e `slate` foram remapeadas para essa paleta
 * para que o app inteiro herde as cores sem trocar cada classe.
 */
const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    // tokens.ts guarda as classes de cor dos selos de estado e status
    "./src/lib/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Archivo", "system-ui", "sans-serif"],
      },
      colors: {
        border: "var(--border)",
        input: "var(--input)",
        ring: "var(--ring)",
        background: "var(--background)",
        foreground: "var(--foreground)",
        papel: "var(--background)",
        // Verde da logo (tons do infinito e da folha)
        reusa: {
          50: "#eef6ec",
          100: "#d9ecd6",
          200: "#b5d9ae",
          300: "#86c07f",
          400: "#56a456",
          500: "#3c903c",
          600: "#2a8440",
          700: "#18783c",
          800: "#136232",
          900: "#104d29",
          950: "#082c17",
        },
        // Verde-broto da ponta da folha
        lime: {
          50: "#f6faeb",
          100: "#ebf4d2",
          200: "#d8eaa8",
          300: "#c1dc7e",
          400: "#a8cc54",
          500: "#8fb63b",
          600: "#71952c",
          700: "#577224",
          800: "#455a21",
          900: "#3a4c1f",
          950: "#1e290c",
        },
        // Neutros puxados para o grafite esverdeado do nome na logo
        slate: {
          50: "#f5f7f6",
          100: "#eaeeec",
          200: "#d7dedb",
          300: "#b9c4c0",
          400: "#8c9995",
          500: "#5f6c68",
          600: "#4d5956",
          700: "#3b4645",
          800: "#2c3635",
          900: "#212b2b",
          950: "#182020",
        },
        kraft: {
          100: "#f1e4d2",
          200: "#e3cba9",
          300: "#d4b489",
          400: "#c49a6c",
          500: "#a97e52",
          600: "#8a6440",
          900: "#3d2c1c",
        },
      },
      borderRadius: {
        lg: "0.375rem",
        xl: "0.5rem",
        "2xl": "0.625rem",
        "3xl": "0.75rem",
        "4xl": "1rem",
      },
      boxShadow: {
        soft: "0 1px 0 rgba(35, 38, 43, 0.06)",
        "soft-lg": "0 1px 0 rgba(35, 38, 43, 0.08)",
        "soft-xl": "0 24px 48px -12px rgba(23, 27, 37, 0.35)",
        "glow-reusa": "none",
        "glow-lime": "none",
        tag: "0 1px 0 rgba(61, 44, 28, 0.25), 0 3px 6px -2px rgba(61, 44, 28, 0.25)",
      },
      keyframes: {
        pulseSlow: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.5" },
        },
        pageIn: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "none" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        // Etiqueta amarrada pelo furo: balança e assenta
        tagSwing: {
          "0%": { transform: "rotate(-2deg)" },
          "30%": { transform: "rotate(-9deg)" },
          "60%": { transform: "rotate(2deg)" },
          "80%": { transform: "rotate(-4deg)" },
          "100%": { transform: "rotate(-2deg)" },
        },
      },
      animation: {
        "pulse-slow": "pulseSlow 2.5s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "page-in": "pageIn 0.28s cubic-bezier(0.16, 1, 0.3, 1) backwards",
        "fade-in": "fadeIn 0.2s ease-out forwards",
        "tag-swing": "tagSwing 0.7s cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
