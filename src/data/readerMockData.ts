import booksFromJson from './books.json';
import type {
  Book,
  DonationIntent,
  Loan,
  PointTransaction,
  Reward,
  RewardReservation,
  User,
} from '../types/library';

// Livros adicionais realistas da literatura brasileira e mundial para enriquecer busca e filtros,
// somados aos exemplares carregados diretamente de src/data/books.json.
const ADDITIONAL_BOOKS: Book[] = [
  {
    id: 'bk-004',
    tombo: '42394',
    classificationCode: '869.93',
    title: 'Quarto de Despejo: Diário de uma Favelada',
    author: 'Carolina Maria de Jesus',
    synopsis:
      'Relato autêntico e potente do cotidiano na favela do Canindé, em São Paulo, escrito em diários entre 1955 e 1960 por uma das vozes mais marcantes da literatura brasileira.',
    category: 'Biografia',
    status: 'available',
    coverUrl: '',
  },
  {
    id: 'bk-005',
    tombo: '42395',
    classificationCode: '869.93',
    title: 'Dom Casmurro',
    author: 'Machado de Assis',
    synopsis:
      'Bento Santiago narra suas memórias de juventude e seu relacionamento com Capitu, construindo um dos maiores clássicos sobre memória, ciúme e ambiguidade da língua portuguesa.',
    category: 'Romance',
    status: 'available',
    coverUrl: '',
  },
  {
    id: 'bk-006',
    tombo: '42396',
    classificationCode: '869.93',
    title: 'Capitães da Areia',
    author: 'Jorge Amado',
    synopsis:
      'A trajetória de Pedro Bala e de um grupo de meninos em situação de rua que vivem em um trapiche abandonado em Salvador, buscando amizade, sobrevivência e liberdade.',
    category: 'Romance',
    status: 'borrowed',
    coverUrl: '',
  },
  {
    id: 'bk-007',
    tombo: '42397',
    classificationCode: '869.93',
    title: 'A Hora da Estrela',
    author: 'Clarice Lispector',
    synopsis:
      'A história de Macabéa, jovem alagoana datilógrafa no Rio de Janeiro, narrada com sensibilidade profunda sobre existência, invisibilidade social e esperança.',
    category: 'Romance',
    status: 'available',
    coverUrl: '',
  },
  {
    id: 'bk-008',
    tombo: '42398',
    classificationCode: '028.5',
    title: 'O Menino Maluquinho',
    author: 'Ziraldo',
    synopsis:
      'Com uma panela na cabeça e muita imaginação, um garoto cheio de alegria vive aventuras inesquecíveis ao lado dos amigos e da família.',
    category: 'Infantil',
    status: 'available',
    coverUrl: '',
  },
  {
    id: 'bk-009',
    tombo: '42399',
    classificationCode: '869.91',
    title: 'Alguma Poesia',
    author: 'Carlos Drummond de Andrade',
    synopsis:
      'Obra inaugural do poeta mineiro que reúne poemas emblemáticos do modernismo brasileiro, combinando humor, cotidiano e reflexão humana.',
    category: 'Poesia',
    status: 'reserved',
    coverUrl: '',
  },
  {
    id: 'bk-010',
    tombo: '42400',
    classificationCode: '869.93',
    title: 'Torto Arado',
    author: 'Itamar Vieira Junior',
    synopsis:
      'No sertão da Chapada Diamantina, as irmãs Bibiana e Belonísia têm suas vidas transformadas por um acidente de infância e pela luta por terra, voz e dignidade.',
    category: 'Romance',
    status: 'available',
    coverUrl: '',
  },
  {
    id: 'bk-011',
    tombo: '42401',
    classificationCode: '028.5',
    title: 'Reinações de Narizinho',
    author: 'Monteiro Lobato',
    synopsis:
      'As aventuras fantásticas no Sítio do Picapau Amarelo com Narizinho, Pedrinho, a boneca falante Emília e o sábio Visconde de Sabugosa.',
    category: 'Infantil',
    status: 'available',
    coverUrl: '',
  },
  {
    id: 'bk-012',
    tombo: '42402',
    classificationCode: '869.93',
    title: 'Vidas Secas',
    author: 'Graciliano Ramos',
    synopsis:
      'Fabiano, Sinhá Vitória, seus dois filhos e a cadela Baleia enfrentam a seca implacável no sertão nordestino em busca de uma vida digna.',
    category: 'Literatura',
    status: 'available',
    coverUrl: '',
  },
];

// Lista inicial unificando o arquivo src/data/books.json com os exemplares complementares.
export const INITIAL_BOOKS: Book[] = [
  ...(booksFromJson as Book[]),
  ...ADDITIONAL_BOOKS,
];

// Leitor autenticado na demonstração: possui totalPoints (135 - Ouro) diferente de availablePoints (85),
// evidenciando a RN02 (resgates anteriores abateram apenas o saldo disponível, sem afetar o nível).
export const INITIAL_CURRENT_USER_ID = '44444444-4444-4444-4444-444444444444';

// Lista de leitores para compor o Ranking Geral ordenado por totalPoints.
export const INITIAL_USERS: User[] = [
  {
    id: '55555555-5555-5555-5555-555555555555',
    name: 'Rafael Oliveira Mendes',
    email: 'rafael.mendes@email.com',
    role: 'reader',
    totalPoints: 230,
    availablePoints: 110,
    level: 'diamond',
    createdAt: '2026-08-10T10:00:00Z',
  },
  {
    id: '66666666-6666-6666-6666-666666666666',
    name: 'Helena Ribeiro Santos',
    email: 'helena.santos@email.com',
    role: 'reader',
    totalPoints: 165,
    availablePoints: 95,
    level: 'gold',
    createdAt: '2026-09-04T14:30:00Z',
  },
  {
    id: INITIAL_CURRENT_USER_ID,
    name: 'Mariana Costa Silva',
    email: 'mariana.silva@email.com',
    role: 'reader',
    totalPoints: 135,
    availablePoints: 85,
    level: 'gold',
    createdAt: '2026-09-18T09:15:00Z',
  },
  {
    id: '33333333-3333-3333-3333-333333333333',
    name: 'Lucas Ferreira Lima',
    email: 'lucas.lima@email.com',
    role: 'reader',
    totalPoints: 95,
    availablePoints: 95,
    level: 'silver',
    createdAt: '2026-10-02T11:20:00Z',
  },
  {
    id: '22222222-2222-2222-2222-222222222222',
    name: 'Ana Beatriz Souza',
    email: 'ana.souza@email.com',
    role: 'reader',
    totalPoints: 40,
    availablePoints: 40,
    level: 'bronze',
    createdAt: '2026-11-12T16:00:00Z',
  },
];

// Empréstimos ativos vinculados ao leitor atual (referenciando IDs existentes em INITIAL_BOOKS).
export const INITIAL_LOANS: Loan[] = [
  {
    id: 'loan-001',
    userId: INITIAL_CURRENT_USER_ID,
    bookId: 'bk-001',
    borrowedAt: '2026-12-05T14:00:00Z',
    dueDate: '2026-12-19T18:00:00Z',
    status: 'active',
  },
  {
    id: 'loan-002',
    userId: INITIAL_CURRENT_USER_ID,
    bookId: 'bk-006',
    borrowedAt: '2026-12-09T10:30:00Z',
    dueDate: '2026-12-23T18:00:00Z',
    status: 'active',
  },
  {
    id: 'loan-003',
    userId: '33333333-3333-3333-3333-333333333333',
    bookId: 'bk-003',
    borrowedAt: '2026-11-25T11:00:00Z',
    dueDate: '2026-12-09T18:00:00Z',
    status: 'overdue',
  },
];

// Brindes da vitrine cobrindo os 3 cenários da RN02 (Resgate/Reserva): disponível com saldo, saldo insuficiente e esgotado.
export const INITIAL_REWARDS: Reward[] = [
  {
    id: 'rw-001',
    title: 'Marca-páginas Magnético Nina Silva',
    description:
      'Kit com 2 marca-páginas magnéticos ilustrados com frases de autores brasileiros.',
    pointsCost: 25,
    stock: 12,
    imageUrl: '',
  },
  {
    id: 'rw-002',
    title: 'Ecobag Literária em Algodão Cru',
    description:
      'Sacola ecológica reforçada ideal para transportar seus livros emprestados com segurança.',
    pointsCost: 50,
    stock: 6,
    imageUrl: '',
  },
  {
    id: 'rw-003',
    title: 'Caderno de Leituras Capa Dura',
    description:
      'Caderno pautado com fichas para registrar resenhas, citações favoritas e metas literárias.',
    pointsCost: 75,
    stock: 3,
    imageUrl: '',
  },
  {
    id: 'rw-004',
    title: 'Box Clássicos da Literatura Brasileira',
    description:
      'Edição especial com três obras clássicas comentadas para a estante do leitor.',
    pointsCost: 120,
    stock: 2,
    imageUrl: '',
  },
  {
    id: 'rw-005',
    title: 'Caneca Cerâmica Bibliomoedas',
    description:
      'Caneca exclusiva de 320ml da Biblioteca Comunitária para acompanhar suas leituras.',
    pointsCost: 60,
    stock: 0,
    imageUrl: '',
  },
];

// Histórico inicial de movimentações de pontos do leitor atual.
export const INITIAL_TRANSACTIONS: PointTransaction[] = [
  {
    id: 'tx-001',
    userId: INITIAL_CURRENT_USER_ID,
    type: 'donation_approved',
    points: 20,
    description: 'Doação aprovada: "Memórias Póstumas de Brás Cubas"',
    createdAt: '2026-11-20T15:00:00Z',
  },
  {
    id: 'tx-002',
    userId: INITIAL_CURRENT_USER_ID,
    type: 'reward_redemption',
    points: -50,
    description: 'Reserva de brinde: Ecobag Literária em Algodão Cru',
    createdAt: '2026-11-28T11:10:00Z',
  },
  {
    id: 'tx-003',
    userId: INITIAL_CURRENT_USER_ID,
    type: 'loan_return',
    points: 10,
    description: 'Devolução antecipada (3+ dias): "O Cortiço"',
    createdAt: '2026-12-04T16:40:00Z',
  },
];

// Intenções de doação iniciais para demonstração da fila de triagem (RN03).
export const INITIAL_DONATION_INTENTS: DonationIntent[] = [
  {
    id: 'don-001',
    userId: INITIAL_CURRENT_USER_ID,
    title: 'O Pequeno Príncipe',
    author: 'Antoine de Saint-Exupéry',
    conditionNotes: 'Capa íntegra, páginas limpas, sem grifos ou orelhas.',
    photoUrl: '',
    status: 'pending',
    createdAt: '2026-12-08T13:20:00Z',
  },
  {
    id: 'don-002',
    userId: '33333333-3333-3333-3333-333333333333',
    title: 'Memórias de um Sargento de Milícias',
    author: 'Manuel Antônio de Almeida',
    conditionNotes: 'Edição brochura em ótimo estado, miolo firme e sem manchas.',
    photoUrl: '',
    status: 'pending',
    createdAt: '2026-12-10T15:45:00Z',
  },
];

// Reserva inicial pendente de retirada no balcão (coerente com a transação tx-002).
export const INITIAL_RESERVATIONS: RewardReservation[] = [
  {
    id: 'res-001',
    userId: INITIAL_CURRENT_USER_ID,
    rewardId: 'rw-002',
    rewardTitle: 'Ecobag Literária em Algodão Cru',
    pointsCost: 50,
    pickupCode: 'RET-4821',
    status: 'pending',
    createdAt: '2026-11-28T11:10:00Z',
  },
];
