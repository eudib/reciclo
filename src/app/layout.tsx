import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { AppShell } from "@/components/layout/AppShell";
import { ImageDropLayer } from "@/components/ui/ImageDropZone";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Desenha por baixo do notch e do indicador de início; as barras usam env(safe-area-inset-*)
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f1f4f1" },
    { media: "(prefers-color-scheme: dark)", color: "#182020" },
  ],
};

export const metadata: Metadata = {
  title: "ReCiclo: doação de usados em Sorocaba",
  description:
    "Doe e encontre móveis, eletrodomésticos, roupas e materiais usados em bom estado perto de você, com laudo de conservação e frete combinado.",
  keywords: [
    "doação",
    "reutilização",
    "sustentabilidade",
    "economia circular",
    "móveis usados",
    "eletrodomésticos",
    "reciclagem",
    "Sorocaba",
  ],
  authors: [{ name: "ReCiclo Team" }],
  // "Adicionar à Tela de Início" abre como app, sem a barra do Safari
  appleWebApp: {
    capable: true,
    title: "ReCiclo",
    statusBarStyle: "default",
  },
  icons: {
    icon: "/logo-icon.png",
    shortcut: "/logo-icon.png",
    apple: "/logo-icon.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        {/* Aplica o tema antes da primeira pintura; a regra é a mesma do ThemeProvider */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("reusa_theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`,
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Archivo:ital,wdth,wght@0,62..125,100..900;1,62..125,100..900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans">
        <ThemeProvider>
          <AppShell>{children}</AppShell>
          <ImageDropLayer />
        </ThemeProvider>
      </body>
    </html>
  );
}
