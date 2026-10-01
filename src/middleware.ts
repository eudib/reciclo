import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = request.cookies.get("reusa_session")?.value;

  // Rotas públicas que não exigem login
  const isAuthRoute = pathname === "/login" || pathname === "/cadastro";
  const isApiRoute = pathname.startsWith("/api");
  const isStaticRoute =
    pathname.startsWith("/_next") ||
    pathname.startsWith("/images") ||
    pathname.includes("favicon.ico") ||
    // Arquivos de public/ (logos, ícones) precisam carregar também na tela de login
    /\.(png|jpe?g|svg|webp|ico)$/i.test(pathname);

  if (isStaticRoute || isApiRoute) {
    return NextResponse.next();
  }

  // Redireciona a raiz "/" para explorar ou login
  if (pathname === "/") {
    if (session) {
      return NextResponse.redirect(new URL("/explorar", request.url));
    } else {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  // Se o usuário já estiver logado e tentar acessar /login ou /cadastro, leva para /explorar
  if (isAuthRoute && session) {
    return NextResponse.redirect(new URL("/explorar", request.url));
  }

  // Se não estiver logado e tentar acessar rotas protegidas
  if (!session && !isAuthRoute) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
