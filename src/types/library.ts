export interface Book {
  id: string;
  tombo: string;
  classificationCode: string;
  title: string;
  author: string;
  synopsis: string;
  category: string;
  status: 'available' | 'borrowed' | 'reserved';
  coverUrl: string;
}

// Interface Book define os campos necessários para um livro na biblioteca.
// id: identificador único do livro (ex: bk-001)
// tombo: número de tombo do exemplar físico
// classificationCode: código de classificação da biblioteca (ex: 869.93)
// title: título do livro
// author: autor do livro
// synopsis: sinopse do livro, obtida da API Google Books ou preenchida manualmente
// category: categoria do livro (ex: Literatura, Ciência, etc.)
// status: status de empréstimo ('available', 'borrowed', 'reserved')
// coverUrl: URL da capa do livro, gerada pela API Google Books

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  role: 'reader' | 'admin';
  totalPoints: number;
  availablePoints: number;
  level: 'bronze' | 'silver' | 'gold' | 'diamond';
  createdAt: string;
}

// User representa um leitor ou administrador do sistema.
// id: identificador único (UUID)
// name: nome completo do usuário
// email: endereço de e-mail
// avatarUrl: URL da foto de perfil (opcional)
// role: papel do usuário ('reader' para leitor, 'admin' para bibliotecário)
// totalPoints: pontos totais acumulados (não diminuem com resgates)
// availablePoints: saldo de pontos disponíveis para trocar por brindes
// level: nível do leitor (Bronze, Prata, Ouro ou Diamante) baseado em pontos totais
// createdAt: data de criação do usuário

export interface Loan {
  id: string;
  userId: string;
  bookId: string;
  borrowedAt: string;
  dueDate: string;
  returnedAt?: string;
  status: 'active' | 'returned' | 'overdue';
}

// Loan representa um empréstimo de livro.
// id: identificador único do empréstimo
// userId: ID do leitor que emprestou o livro
// bookId: ID do livro emprestado
// borrowedAt: data do empréstimo
// dueDate: data de devolução prevista
// returnedAt: data de devolução real (opcional)
// status: status do empréstimo ('active' se ainda não devolvido, 'returned' se devolvido no prazo, 'overdue' se atrasado)

export interface Reward {
  id: string;
  title: string;
  description: string;
  pointsCost: number;
  stock: number;
  imageUrl: string;
}

// Reward representa um brinde disponível para troca por pontos.
// id: identificador único do brinde
// title: nome do brinde
// description: descrição do brinde
// pointsCost: quantidade de pontos necessários para reservar o brinde
// stock: quantidade em estoque
// imageUrl: URL da imagem do brinde

export interface DonationIntent {
  id: string;
  userId: string;
  title: string;
  author: string;
  conditionNotes: string;
  photoUrl: string;
  status: 'pending' | 'approved' | 'rejected';
  awardedPoints?: number;
  rejectionReason?: string;
  createdAt: string;
}

// DonationIntent representa uma intenção de doação de livro.
// id: identificador único da intenção
// userId: ID do leitor que enviou a doação
// title: título do livro
// author: autor do livro
// conditionNotes: notas sobre as condições físicas do livro
// photoUrl: URL da foto do livro
// status: status da intenção ('pending' se pendente de aprovação, 'approved' se aprovada, 'rejected' se rejeitada)
// createdAt: data de criação da intenção

export interface PointTransaction {
  id: string;
  userId: string;
  type: 'loan_return' | 'donation_approved' | 'reward_redemption' | 'admin_adjustment';
  points: number;
  description: string;
  createdAt: string;
}

// PointTransaction representa um movimento de pontos no sistema.
// id: identificador único do movimento
// userId: ID do leitor afetado pelo movimento
// type: tipo de transação ('loan_return' para devolução, 'donation_approved' para doação aprovada, 'reward_redemption' para resgate de brinde, 'admin_adjustment' para ajuste administrativo)
// points: quantidade de pontos adicionados ou subtraídos
// description: descrição da transação
// createdAt: data de criação da transação

export interface RewardReservation {
  id: string;
  userId: string;
  rewardId: string;
  rewardTitle: string;
  pointsCost: number;
  pickupCode: string;
  status: 'pending' | 'picked_up';
  createdAt: string;
}

// RewardReservation representa uma reserva de brinde para retirada presencial no balcão (RN02).
// id: identificador único da reserva
// userId: ID do leitor que realizou a reserva
// rewardId: ID do brinde reservado
// rewardTitle: nome do brinde no momento da reserva
// pointsCost: custo em Bibliomoedas (B$) debitado do saldo disponível
// pickupCode: código gerado para conferência e baixa presencial na biblioteca
// status: status da retirada ('pending' aguardando retirada no balcão, 'picked_up' retirada confirmada)
// createdAt: data e hora da reserva

export type ReaderTabId =
  | 'dashboard'
  | 'catalog'
  | 'rewards'
  | 'donations'
  | 'how-it-works';

// ReaderTabId define os identificadores das abas de navegação da Visão do Leitor.

export type AdminTabId = 'donations' | 'returns' | 'rewards' | 'catalog';

// AdminTabId define os identificadores das 4 abas do Painel da Biblioteca (Administrador).

export type AppViewMode = 'reader' | 'admin';

// AppViewMode controla a alternância desacoplada entre Visão do Leitor e Painel da Biblioteca.
