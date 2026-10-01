# 🌿 ReCiclo — Plataforma de Economia Circular & Doação de Usados

O **ReCiclo** é uma plataforma web moderna e sustentável para conectar pessoas e instituições que desejam doar ou reutilizar objetos usados em bom estado (móveis, eletrodomésticos, eletrônicos, roupas, brinquedos e materiais de construção). O projeto conta com avaliação inteligente do estado de conservação por **Google Gemini**, cotação de frete por porte com transportadoras parceiras, gestão de coletas institucionais e chat integrado.

---

## 🚀 Tecnologias Utilizadas

- **Next.js 14+ (App Router)** com TypeScript
- **Tailwind CSS** com design system sustentável (paleta verde floresta `#14532d` e verde-limão `#84cc16`)
- **Google Gemini API** (`@google/genai`) para laudo de visão computacional
- **Zustand** para gerenciamento de estado global e autenticação
- **Persistência Mock em LocalStorage** (`src/lib/db/`) com interfaces desacopladas e agnósticas (prontas para substituição por Prisma/Supabase sem alterar componentes)
- **Lucide React** para ícones consistentes
- **Canvas-Confetti** para celebração interativa ao publicar anúncios

---

## 📁 Arquitetura de Pastas

```text
c:/Facens/UPX/
├── .env.example                # Modelo de variáveis de ambiente
├── .env.local                  # Variáveis de ambiente locais (GEMINI_API_KEY)
├── package.json                # Dependências e scripts do projeto
├── tailwind.config.ts          # Tokens do design system (cores, sombras, raios)
├── tsconfig.json               # Configurações TypeScript e aliases (@/*)
├── src/
│   ├── middleware.ts           # Proteção de rotas privadas via cookie reusa_session
│   ├── app/
│   │   ├── layout.tsx          # Root layout com ThemeProvider, AppShell e SEO
│   │   ├── globals.css         # Estilos globais e suporte a tema claro/escuro
│   │   ├── page.tsx            # Redirecionamento da raiz para /explorar
│   │   ├── login/              # Tela de autenticação e contas demo
│   │   ├── cadastro/           # Cadastro com busca de CEP via ViaCEP
│   │   ├── explorar/           # Marketplace com filtros avançados e busca
│   │   │   └── [id]/           # Detalhe do item, laudo da IA e ações
│   │   ├── meus-anuncios/      # Abas de interessados e timeline da instituição
│   │   ├── anunciar/           # Wizard de publicação em 6 etapas com laudo IA
│   │   ├── revisoes/           # Acompanhamento de revisão por especialista
│   │   ├── conversas/          # Lista de chats agrupados por anúncio
│   │   │   └── [id]/           # Interface de chat com fotos e atalhos rápidos
│   │   ├── perfil/             # Estatísticas de sustentabilidade e dados editáveis
│   │   └── api/
│   │       └── gemini/
│   │           └── analyze/    # Route handler server-side para análise de imagens
│   ├── components/
│   │   ├── layout/             # Sidebar desktop, Header, BottomNav mobile e AppShell
│   │   ├── modals/             # Modais de retirada presencial e cotação de frete
│   │   ├── onboarding/         # Modal de boas-vindas em 3 telas no primeiro acesso
│   │   ├── theme/              # ThemeProvider para alternância Dark/Light
│   │   └── ui/                 # Componentes base: Button, Input, Badge, Card, Modal
│   └── lib/
│       ├── auth/               # Store Zustand e controle de sessão
│       ├── db/                 # Camada de banco de dados mock (types, seed, storage)
│       ├── tokens.ts           # Mapeamento unificado de cores de estados e badges
│       └── utils.ts            # Funções auxiliares (formatação de moeda, datas e distâncias)
```

---

## 🛠️ Instalação e Execução

### 1. Pré-requisitos
- Node.js 18+ instalado.

### 2. Clonar e Instalar Dependências
```bash
npm install
```

### 3. Configuração da API do Gemini (Opcional)
Crie um arquivo `.env.local` na raiz com sua chave obtida gratuitamente no [Google AI Studio](https://aistudio.google.com/):
```env
GEMINI_API_KEY=sua_chave_gemini_aqui
```
> **Nota:** Caso a chave não seja informada, o sistema acionará automaticamente o analisador heurístico de alta precisão embutido, permitindo testar todas as funcionalidades do laudo visual de imediato sem interrupções.

### 4. Executar o Servidor de Desenvolvimento
```bash
npm run dev
```
Abra [http://localhost:3000](http://localhost:3000) no seu navegador.

---

## 👥 Contas de Demonstração Rápidas

A plataforma já vem populada com dados realistas e permite alternar com 1 clique:
- **Gabriel Silva** (`gabriel@exemplo.com` | senha `123`) — Doador com itens cadastrados e propostas recebidas.
- **Mariana Santos** (`mariana@exemplo.com` | senha `123`) — Eco Pioneira, arquiteta sustentável.
- **Carlos Mendes** (`carlos@exemplo.com` | senha `123`) — Marceneiro e especialista em reparos.
- **Beatriz Oliveira** (`beatriz@exemplo.com` | senha `123`) — Focada em brinquedos e materiais escolares.
