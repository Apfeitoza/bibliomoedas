# 📚 Bibliomoedas (B$) — Biblioteca Comunitária Gamificada

Aplicação web **Mobile-First** e acessível desenvolvida em **React + TypeScript** para dar transparência e engajamento ao programa de incentivo à leitura **Bibliomoedas (B$)**, inspirada na realidade da **Biblioteca Pública Municipal de Assis "Nina Silva"** (Assis/SP).

Projeto desenvolvido no âmbito da **Atividade Extensionista II** do curso de **CST em Análise e Desenvolvimento de Sistemas (UNINTER)**, alinhado ao **ODS 04 — Educação de Qualidade**.

> **Arquitetura desacoplada:** o protótipo (MVP) opera de forma independente do sistema legado da biblioteca, com foco em experiência do leitor, acessibilidade (WCAG 2.1 AA / eMAG) e reutilização modular de componentes.

---

##  Funcionalidades

###  Visão do Leitor
* **Painel do Leitor:** exibe saldo disponível (`B$`), pontos totais acumulados, barra de progresso de nível, empréstimos ativos, ranking geral de leitores, extrato de movimentações e QR Code de acesso rápido.
* **Catálogo do Acervo:** busca em tempo real por título, autor ou número de tombo, filtros por categoria e disponibilidade, e cards com sinopse retrátil (`BookCard`).
* **Vitrine de Brindes:** consulta de estoque e custo em `B$`, bloqueio automático por saldo insuficiente ou item esgotado, confirmação via modal acessível e geração de código de retirada presencial (`RET-XXXX`).
* **Intenção de Doação:** checklist obrigatório de triagem, envio de dados do exemplar e upload de foto com redimensionamento automático no navegador e pré-visualização imediata.
* **Como Funciona:** guia visual com as regras de pontuação, níveis e critérios de doação.

### Painel da Biblioteca (Administrador)
* **Alternância de Perfil:** seletor no cabeçalho para alternar instantaneamente entre *Visão do Leitor* e *Painel da Biblioteca*, com estado compartilhado em tempo real.
* **Fila de Validação de Doações:** avaliação de exemplares pendentes com foto, aprovação com crédito de `+B$ 10` ou `+B$ 20` (com recálculo automático de nível) ou recusa com motivo.
* **Validação de Devoluções e Pontos:** baixa de empréstimos ativos/atrasados com enquadramento oficial (*no prazo*, *antecipada 3+ dias* ou *em atraso*), liberação automática do livro no catálogo e crédito no extrato.
* **Reservas e Gestão de Brindes:** conferência de códigos de retirada (`RET-XXXX`), controle de estoque (`+` / `-`) e cadastro de novos brindes com imagem.
* **Gestão do Acervo (CRUD):** busca rápida, cadastro manual (tombo, classificação bibliográfica, categoria, sinopse, capa e status), edição e exclusão com confirmação em modal.

---

## 🎯 Regras do Programa Bibliomoedas (B$)

| Ação | Pontuação | Observação |
| :--- | :---: | :--- |
| Empréstimo realizado | **+B$ 1** | Limite de até 2 empréstimos pontuados por semana |
| Devolução no prazo | **+B$ 5** | Limite de até 2 devoluções pontuadas por semana |
| Devolução antecipada (3+ dias) | **+B$ 10** | Incentivo à circulação rápida do acervo |
| Devolução em atraso | **B$ 0** | Não gera pontos e pode resultar em suspensão |
| Doação de livro aprovada | **+B$ 10 a +B$ 20** | Crédito liberado após triagem presencial da equipe |

* **Separação de saldos:** o **Saldo Disponível (`availablePoints`)** é usado para reservar brindes, enquanto os **Pontos Totais (`totalPoints`)** nunca diminuem com resgates e definem o nível e o ranking do leitor.
* **Níveis de leitor:** **Bronze** (0–49 pts) • **Prata** (50–99 pts) • **Ouro** (100–199 pts) • **Diamante** (200+ pts).

---

## Acessibilidade e UX (WCAG 2.1 AA / eMAG)

* **Design Mobile-First:** layout pensado para uso em smartphones a partir de 360px, com áreas de toque mínimas de `44×44px` e botões em largura total abaixo de `768px`.
* **Contraste e Semântica:** relação de contraste mínima `4.5:1`, hierarquia de títulos limpa, link de salto rápido (*Pular para o conteúdo principal*) e feedbacks dinâmicos via `role="status"` e `aria-live="polite"`.
* **Componentes Acessíveis Reutilizáveis (`src/components/ui/`):**
  * `Modal` com *focus trap*, fechamento via `Esc` e restauração de foco;
  * `Select` customizado com navegação integral por teclado (`ArrowUp`, `ArrowDown`, `Home`, `End`, `Enter`, `Esc`) e quebra de linha segura em telas pequenas;
  * `ImagePicker` com redimensionamento leve via `<canvas>` (máx. 600px) e proporções fixas (`aspect-[2/3]` para livros e `aspect-[4/3]` para brindes).

---

## Tecnologias Utilizadas

* **Front-End:** React, TypeScript e Vite
* **Estilização e Ícones:** Tailwind CSS v3 e Lucide React (`lucide-react`)
* **Banco de Dados (Modelagem / Integração):** Supabase (PostgreSQL) — script relacional em `supabase/seed.sql`

---

## Estrutura do Projeto

```text
├── src/
│   ├── components/
│   │   ├── admin/       # Telas do Painel da Biblioteca (Doações, Devoluções, Brindes, Acervo)
│   │   ├── layout/      # ReaderLayout, AdminLayout e ProfileSwitcher
│   │   ├── reader/      # Telas da Visão do Leitor (Dashboard, Catálogo, Brindes, Doação, Regras)
│   │   └── ui/          # Design System acessível (Button, Badge, Card, BookCard, Input, Textarea, Select, Modal, ImagePicker)
│   ├── data/            # Massa de dados inicial (books.json e readerMockData.ts)
│   ├── types/           # Contratos TypeScript de domínio (library.ts)
│   ├── utils/           # Cálculo de níveis (points.ts) e otimização de imagem (image.ts)
│   └── App.tsx          # Estado compartilhado entre Leitor e Biblioteca
├── supabase/
│   └── seed.sql         # Schema relacional PostgreSQL e dados iniciais
└── index.html
```

## Como Executar Localmente
Pré-requisitos
Node.js 18+ e npm

### Passo a passo

# 1. Clone o repositório

`git clone [https://github.com/SEU-USUARIO/bibliomoedas-app.git](https://github.com/SEU-USUARIO/bibliomoedas-app.git)
cd bibliomoedas-app`

# 2. Instale as dependências
`npm install`

# 3. Inicie o servidor de desenvolvimento
`npm run dev`

Para gerar o build de produção e validar a tipagem TypeScript:

`npm run build`

## Próximos Passos (Roadmap)

[x] Etapa 1: Modelagem TypeScript e schema SQL ´(supabase/seed.sql)´

[x] Etapa 2: Design System acessível em Tailwind CSS ´(src/components/ui/)´
[x] Etapa 3: Visão completa do Leitor

[x] Etapa 4: Painel do Administrador com estado compartilhado e polimento Mobile-First

[x] Etapa 5: Persistência em nuvem com Supabase + deploy na Vercel 

[ ] Validação: Testes de usabilidade com usuários reais e coleta de feedback

[ ] Evoluções V2: Autenticação básica (Leitor/Admin) com RLS e restrição de upload apenas por câmera/arquivo na intenção de doação

## Acesse:
MVP em Produção no Vercel
[Acesse aqui o portal!](https://bibliomoedas.vercel.app/)
## Autoria

Desenvolvido por **Ana Paula da Silva Feitoza** — CST em Análise e Desenvolvimento de Sistemas (UNINTER).