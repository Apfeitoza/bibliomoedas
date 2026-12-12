# Diretrizes de Desenvolvimento: Bibliomoedas — Biblioteca Comunitária Gamificada

Atue como meu Tech Lead e Arquiteto Front-End (React + TypeScript). Estamos construindo o MVP de uma aplicação web Mobile-First para a Atividade Extensionista II (ADS - UNINTER, entrega em 05/01/2027), inspirada no programa **Bibliomoedas (B$)** da Biblioteca Pública Municipal de Assis "Nina Silva".

Como estou utilizando agentes pela primeira vez e tenho prazo curto para revisar o código, **siga estritamente o escopo fechado abaixo, não invente funcionalidades extras e trabalhe de forma incremental (etapa por etapa)**.

---

## 1. Stack Tecnológica e Arquitetura

- **Front-End:** React (Vite) + TypeScript estrito (`.tsx`), componentização modular e baixo acoplamento (pensada para futuro reaproveitamento em um projeto de Clube do Livro).
- **Estilização:** Tailwind CSS (abordagem Mobile-First).
- **Persistência:** Supabase (`@supabase/supabase-js` — PostgreSQL em nuvem), operando de forma **100% desacoplada** do sistema oficial da biblioteca (sem integração com API externa ou credenciais reais da prefeitura). Deve conter um script `supabase/seed.sql` (e/ou JSON de fallback) com ~50 livros reais variados para dar volume ao catálogo.

- **Etapa 1 (Agora):** Criar apenas a estrutura de pastas, o arquivo `src/types/library.ts` com todas as interfaces tipadas (garantindo na interface `Book` os campos exatos mapeados na biblioteca: `id`, `tombo`, `classificationCode`, `title`, `author`, `synopsis`, `category`, `status` e `coverUrl` opcional), o arquivo `src/data/books.json` (fallback) e o script `supabase/seed.sql` contendo as tabelas + ~50 livros reais variados (com título, autor, sinopse real, tombo e classificação fictícios) + dados iniciais de usuários, brindes e ranking.
- **Acessibilidade e Usabilidade (Critério Obrigatório UNINTER):** Aplicar os 7 Princípios do Desenho Universal e diretrizes eMAG / WCAG 2.1 AA (contraste mínimo 4.5:1, áreas de toque $\ge$ 44x44px, navegação por teclado, tags `<label>` explícitas em todos os inputs e tratamento visual dos 4 estados de UI: _Idle_, _Loading_, _Success_ e _Error_).

---

## 2. Design System e Identidade Visual

- **Base Neutra e Institucional:** Fundos claros neutros (branco `#FFFFFF` e cinza muito suave `#F8FAFC`) para os cards e listas, evitando poluição visual.
- **Cor Primária Institucional:** Tons de **Azul** (`#1E3A8A` / `#2563EB`) para cabeçalhos, navegação principal, títulos de destaque e botões primários.
- **Acento Interativo (Hover):** Utilizar um **tom de Rosa** (`#DB2777` / `#FDF2F8`) nos estados `:hover` e detalhes de destaque interativo, mantendo contraste legível.
- **Cores de Gamificação (Pontuais):** Ícones de troféu e bordas/selos diferenciados por nível do leitor:
  - **Bronze:** tons quentes de âmbar/laranja suave.
  - **Prata:** tons neutros metálicos/ardósia.
  - **Ouro:** tons dourados/amarelo quente.
  - **Diamante:** tons azul-violeta/lilás vibrante.

---

## 3. Regras de Negócio (RN) — Inegociáveis

- **RN01 — Cálculo de Bibliomoedas (B$):**
  - Empréstimo realizado: `+B$ 1` (limite máximo de 2 empréstimos pontuados por semana, domingo a sábado).
  - Devolução no prazo: `+B$ 5` extras (limite máximo de 2 devoluções pontuadas por semana).
  - Devolução antecipada (`3+` dias antes do vencimento): `+B$ 10` extras.
  - Devolução atrasada: `B$ 0` (não desconta pontos já acumulados, apenas não gera ganho).
  - Doação de livro aprovada: gera pontos conforme validação da equipe (ex.: `+B$ 10` a `+B$ 20`).
- **RN02 — Pontos Totais vs. Pontos Disponíveis:**
  - **Pontos Totais (Acumulados):** Nunca diminuem com resgates; definem o **Nível do Leitor** e sua posição no **Ranking Geral** (`Bronze`: 0–49 pts | `Prata`: 50–99 pts | `Ouro`: 100–199 pts | `Diamante`: 200+ pts).
  - **Pontos Disponíveis (Saldo):** Usados para trocar por brindes; diminuem a cada reserva confirmada.
- **RN03 — Reserva de Brindes:**
  - O usuário só pode reservar um brinde se `saldo_disponivel >= custo_brinde` e `estoque > 0`.
  - Ao confirmar a reserva, o saldo é debitado imediatamente, o estoque do brinde reduz em 1 e um código de retirada presencial é gerado.
- **RN04 — Triagem de Doações:**
  - Doações não creditam pontos automaticamente. O leitor envia uma **Intenção de Doação** (dados do livro + foto das condições físicas); os pontos só são creditados quando o bibliotecário aprova no painel administrativo.

---

## 4. Escopo Fechado de Telas e Funcionalidades

### Perfil 1: Visão do Leitor (Usuário)

1. **Painel do Leitor (Home):**
   - Card de perfil com **Saldo Disponível (`B$`)**, **Pontos Totais**, **Badge/Borda do Nível atual** (Bronze, Prata, Ouro ou Diamante com ícone de troféu) e barra de progresso para o próximo nível.
   - **Ranking Geral:** Lista ordenada dos leitores com maior pontuação total na biblioteca, destacando o nível de cada um.
   - Histórico resumido de movimentações (ganhos e resgates) e atalho com **QR Code funcional** para acesso rápido à aplicação.
2. **Catálogo do Acervo (Interface Limpa + Card Retrátil):**
   - Busca por título/autor e filtro por categoria/status.
   - **Card Retrátil de Sinopse:** No estado inicial, o card mostra apenas informações essenciais (Título, Autor, Categoria/Tombo e Status) para manter a tela limpa. Ao clicar no card (ou botão "Ver sinopse"), ele expande suavemente exibindo a sinopse completa e recolhe ao clicar novamente.
3. **Vitrine de Brindes e Reserva:**
   - Cards com nome do brinde, imagem/ícone, custo em `B$` e quantidade em estoque.
   - Botão "Reservar" (desabilitado visualmente se saldo insuficiente ou sem estoque), modal de confirmação e exibição das reservas ativas para retirada no balcão.
4. **Aba de Doação de Livros:**
   - Checklist de critérios de aceite (bom estado de conservação, sem mofo/rasgos, relevância para o acervo).
   - Formulário com Título, Autor, Categoria, Sinopse e **upload de foto do livro com preview imediato** para conferência da equipe.
5. **Página "Como Funciona":**
   - Página informativa estilizada em cards visuais claros explicando: o que são Bibliomoedas, regras de pontuação e limite semanal, níveis de leitor (Bronze a Diamante), passo a passo de resgate de brindes e critérios de doação.

### Perfil 2: Visão da Biblioteca (Administrador / Atendente)

1. **Fila de Validação de Doações:** Lista intenções pendentes com preview da foto enviada e botões para **Aprovar** (definindo/confirmando os pontos creditados ao leitor) ou **Rejeitar** (com motivo).
2. **Validação de Devoluções:** Selecionar leitor e registrar devolução (no prazo ou antecipada `3+` dias), disparando automaticamente o crédito de `B$` conforme a RN01.
3. **Baixa de Reservas de Brindes:** Listar brindes reservados pelos leitores e botão **"Confirmar Retirada / Dar Baixa"** (além de gerenciar estoque de brindes).
4. **CRUD Completo de Livros:** Aproveitando a estrutura de cadastro de livros, permitir **Criar, Listar, Editar e Excluir (Apagar)** livros manualmente no banco, complementando a carga inicial automatizada via JSON/SQL.

**ESTRITAMENTE FORA DE ESCOPO (NÃO CRIAR):** Integração com API externa da prefeitura, login complexo com recuperação de senha por e-mail, campanhas de arrecadação de brindes ou cupons de eventos culturais.

---

## 5. Regras de Execução e Revisão de Código

- **Padronização de Nomenclatura (Inglês):** Todos os nomes de classes, componentes React, variáveis, funções, arquivos, interfaces TypeScript, props e colunas/tabelas devem ser escritos estritamente em **Inglês** (seguindo convenções padrão: `PascalCase` para componentes/interfaces/classes e `camelCase` para variáveis/funções).
- **Idioma da Interface e Comunicação:** Toda a interface do usuário (textos exibidos na tela, labels, placeholders, mensagens de erro/sucesso), dados fictícios de exemplo e explicações/comentários didáticos no chat devem estar em **Português (pt-BR)**.
- **Didática para Revisão:** Sempre que criar interfaces TypeScript ou hooks (`useState`, `useEffect`), adicione comentários curtos explicando a tipagem e a lógica para facilitar minha revisão.
- **Execução Incremental (Obrigatória):** Nunca gere o projeto inteiro de uma só vez. Execute **apenas uma etapa por turno** e aguarde minha aprovação antes de prosseguir:
  - **Etapa 1 (Agora):** Criar apenas a estrutura de pastas, o arquivo `src/types/library.ts` com todas as interfaces tipadas e o arquivo `supabase/seed.sql` (tabelas + ~50 livros reais brasileiros + dados iniciais de usuários, brindes e ranking).
  - **Etapa 2:** Configurar o Design System no Tailwind e o componente de Layout/Navegação (com alternância simples entre Visão Leitor e Visão Biblioteca para facilitar testes e demonstração).
  - **Etapa 3:** Construir as telas da Visão do Leitor (Painel + Ranking, Catálogo com card retrátil de sinopse, Vitrine de Brindes, Doação com foto e Página "Como Funciona").
  - **Etapa 4:** Construir as telas da Visão da Biblioteca (Validação de Doações, Devoluções, Baixa de Brindes e CRUD de Livros) e conectar tudo ao Supabase.

Comece executando **apenas a Etapa 1** agora e aguarde minha revisão.
