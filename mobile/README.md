# ✨ Aura Focus — Aplicativo de Produtividade com Glassmorphism

Aplicativo mobile de produtividade construído com **React Native** e **Expo**, projetado com a estética visual **Glassmorphism** (vidro fosco, bordas chanfradas, reflexos translúcidos e orbes luminosos) e foco em experiência do usuário (UI/UX).

---

## 📱 Recursos da Tela Inicial

1. **Header & Contexto do Usuário**:
   - Saudação dinâmica conforme o horário do dia (*Bom dia / Boa tarde / Boa noite*).
   - Avatar com anel de luz em gradiente cósmico.
   - Badge de ofensiva / streak (*"🔥 12d"*).
   - Botão de notificações translúcido com ponto pulsante.

2. **Hero Card: Progresso Diário & Pomodoro Focus**:
   - Anel e barra de progresso diário em gradiente néon (`#06B6D4` a `#8B5CF6`).
   - Percentual de conclusão e tarefas finalizadas.
   - Widget Pomodoro integrado com botão play/pause luminoso e contagem regressiva de 25 minutos.
   - Badge de metas do dia (pontuação e eficiência).

3. **Ações Rápidas (Glass Quick Actions)**:
   - ➕ *Nova Tarefa*
   - ⏱️ *Modo Foco*
   - 📝 *Anotação Rápida*
   - 📊 *Métricas & Analytics*

4. **Carrossel de Hábitos Diários**:
   - Metas horizontais com ícone, barra de progresso proporcional e contador de sequência diária.
   - Toque para incrementar meta (ex: copos de água, minutos de leitura ou PRs de código).

5. **Lista de Tarefas Interativa**:
   - Filtragem por abas translúcidas (*Todas, Facens / UPX, Trabalho, Pessoal, Hábitos*).
   - Checkbox com transição suave e gradiente ao concluir.
   - Badges de prioridade (*Alta, Média, Baixa*) com cores e transparências dedicadas.
   - Tags de projeto e estimativa de horário.
   - Estado vazio estilizado em vidro com botão de ação rápida.

6. **Glass Bottom Dock (Navegação Flutuante)**:
   - Barra de navegação inferior flutuante com blur intenso, borda com refração óptica e indicador de aba ativa.

---

## 🎨 Segredos do Glassmorphism no React Native

Para alcançar o visual autêntico de vidro sem pesar no desempenho:
- **`expo-blur` (`BlurView`)**: Gera o desfoque gaussiano em tempo real acelerado por GPU.
- **Background Mesh Gradient**: Orbes difusos posicionados atrás dos cartões que brilham através do vidro fosco.
- **Reflexo Superior**: `LinearGradient` sutil no topo dos componentes com `rgba(255, 255, 255, 0.12)` simulando a incidência de luz.
- **Borda Chanfrada**: `borderWidth: 1` com `rgba(255, 255, 255, 0.16)` para dar o efeito de aresta polida.

---

## 🚀 Como Executar o Projeto

No terminal, acesse a pasta `mobile`:

```bash
cd mobile
```

Instale as dependências:

```bash
npm install
```

Inicie o servidor de desenvolvimento Expo:

```bash
npx expo start
```

### Opções para Visualizar:
- **No celular (iOS ou Android)**: Abra o app **Expo Go** e escaneie o QR Code gerado no terminal.
- **No navegador Web**: Pressione `w` no terminal para abrir via Metro Web Bundler.
- **Emulador Android**: Pressione `a`.
- **Simulador iOS (macOS)**: Pressione `i`.
