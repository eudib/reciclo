/*
 * Como cada rota se comporta no celular.
 * Abas raiz mostram a logo e a barra de abas; telas "empurradas" (detalhe)
 * mostram o botão de voltar e escondem a barra, como num app de iPhone.
 */
export interface MobileRoute {
  title: string;
  /** Tela de detalhe: tem botão de voltar e esconde a barra de abas. */
  back?: { href?: string; label: string };
  /** A própria página desenha topo e rodapé (ex.: chat em tela cheia). */
  fullscreen?: boolean;
}

export function mobileRoute(pathname: string): MobileRoute {
  if (/^\/conversas\/[^/]+/.test(pathname)) {
    return { title: "Conversa", back: { href: "/conversas", label: "Conversas" }, fullscreen: true };
  }
  if (/^\/explorar\/[^/]+/.test(pathname)) {
    return { title: "Anúncio", back: { href: "/explorar", label: "Explorar" } };
  }
  if (/^\/usuarios\/[^/]+/.test(pathname)) {
    return { title: "Perfil", back: { label: "Voltar" } };
  }
  if (pathname.startsWith("/revisoes")) return { title: "Revisões", back: { href: "/perfil", label: "Perfil" } };
  if (pathname.startsWith("/entregas")) return { title: "Entregas", back: { href: "/perfil", label: "Perfil" } };
  if (pathname.startsWith("/meus-anuncios")) return { title: "Meus anúncios" };
  if (pathname.startsWith("/conversas")) return { title: "Conversas" };
  if (pathname.startsWith("/anunciar")) return { title: "Anunciar" };
  if (pathname.startsWith("/perfil")) return { title: "Perfil" };
  return { title: "Explorar" };
}
