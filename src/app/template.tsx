// Cada página entra com um leve deslize; o menu, que fica no layout, não pisca.
// Animação em CSS de propósito: ao terminar não sobra "transform" no elemento,
// que prenderia as barras fixas (position: fixed) das páginas dentro dele.
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="animate-page-in">{children}</div>;
}
