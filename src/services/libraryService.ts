import type { BookFormValues } from '../components/admin/BookCatalogManager';
import type { DonationPointsOption } from '../components/admin/DonationQueue';
import type { ReturnFraming } from '../components/admin/LoanReturnsManager';
import type { NewRewardPayload } from '../components/admin/RewardsManager';
import type { NewDonationPayload } from '../components/reader/DonationIntentForm';
import {
  INITIAL_BOOKS,
  INITIAL_DONATION_INTENTS,
  INITIAL_LOANS,
  INITIAL_RESERVATIONS,
  INITIAL_REWARDS,
  INITIAL_TRANSACTIONS,
  INITIAL_USERS,
} from '../data/readerMockData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  Book,
  DonationIntent,
  Loan,
  PointTransaction,
  Reward,
  RewardReservation,
  User,
} from '../types/library';
import { calculateReaderLevel } from '../utils/points';

// ============================================================================
// Tipagens das linhas no PostgreSQL (snake_case) para mapeamento seguro
// ============================================================================

interface UserRow {
  id: string;
  name: string;
  email: string;
  avatar_url: string | null;
  role: User['role'];
  total_points: number;
  available_points: number;
  level: User['level'];
  created_at: string;
}

interface BookRow {
  id: string;
  tombo: string;
  classification_code: string;
  title: string;
  author: string | null;
  synopsis: string | null;
  category: string | null;
  status: Book['status'] | null;
  cover_url: string | null;
}

interface LoanRow {
  id: string;
  user_id: string;
  book_id: string;
  borrowed_at: string;
  due_date: string;
  returned_at: string | null;
  status: Loan['status'] | null;
}

interface RewardRow {
  id: string;
  title: string;
  description: string | null;
  points_cost: number;
  stock: number;
  image_url: string | null;
}

interface DonationIntentRow {
  id: string;
  user_id: string;
  title: string;
  author: string;
  condition_notes: string | null;
  photo_url: string | null;
  status: DonationIntent['status'] | null;
  awarded_points: number | null;
  rejection_reason: string | null;
  created_at: string;
}

interface PointTransactionRow {
  id: string;
  user_id: string;
  type: PointTransaction['type'];
  points: number;
  description: string | null;
  created_at: string;
}

interface RewardReservationRow {
  id: string;
  user_id: string;
  reward_id: string;
  reward_title: string;
  points_cost: number;
  pickup_code: string;
  status: RewardReservation['status'] | null;
  created_at: string;
}

// ============================================================================
// Funções de mapeamento snake_case (PostgreSQL) -> camelCase (Front-End)
// ============================================================================

function mapUserRow(row: UserRow): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    avatarUrl: row.avatar_url ?? '',
    role: row.role,
    totalPoints: row.total_points,
    availablePoints: row.available_points,
    level: row.level,
    createdAt: row.created_at,
  };
}

function mapBookRow(row: BookRow): Book {
  return {
    id: row.id,
    tombo: row.tombo,
    classificationCode: row.classification_code,
    title: row.title,
    author: row.author ?? '',
    synopsis: row.synopsis ?? '',
    category: row.category ?? 'Literatura',
    status: row.status ?? 'available',
    coverUrl: row.cover_url ?? '',
  };
}

function mapLoanRow(row: LoanRow): Loan {
  return {
    id: row.id,
    userId: row.user_id,
    bookId: row.book_id,
    borrowedAt: row.borrowed_at,
    dueDate: row.due_date,
    returnedAt: row.returned_at ?? undefined,
    status: row.status ?? 'active',
  };
}

function mapRewardRow(row: RewardRow): Reward {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? '',
    pointsCost: row.points_cost,
    stock: row.stock,
    imageUrl: row.image_url ?? '',
  };
}

function mapDonationIntentRow(row: DonationIntentRow): DonationIntent {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    author: row.author,
    conditionNotes: row.condition_notes ?? '',
    photoUrl: row.photo_url ?? '',
    status: row.status ?? 'pending',
    awardedPoints: row.awarded_points ?? undefined,
    rejectionReason: row.rejection_reason ?? undefined,
    createdAt: row.created_at,
  };
}

function mapPointTransactionRow(row: PointTransactionRow): PointTransaction {
  return {
    id: row.id,
    userId: row.user_id,
    type: row.type,
    points: row.points,
    description: row.description ?? '',
    createdAt: row.created_at,
  };
}

function mapRewardReservationRow(row: RewardReservationRow): RewardReservation {
  return {
    id: row.id,
    userId: row.user_id,
    rewardId: row.reward_id,
    rewardTitle: row.reward_title,
    pointsCost: row.points_cost,
    pickupCode: row.pickup_code,
    status: row.status ?? 'pending',
    createdAt: row.created_at,
  };
}

// ============================================================================
// Contrato de carga inicial e operações de persistência (Leitor + Admin)
// ============================================================================

export interface InitialLibraryData {
  users: User[];
  books: Book[];
  loans: Loan[];
  rewards: Reward[];
  reservations: RewardReservation[];
  transactions: PointTransaction[];
  donationIntents: DonationIntent[];
}

/**
 * Carrega todas as 7 entidades em paralelo a partir do Supabase.
 * Quando o Supabase não está configurado, retorna imediatamente os dados locais de demonstração.
 */
export async function fetchInitialLibraryData(): Promise<InitialLibraryData> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      users: INITIAL_USERS,
      books: INITIAL_BOOKS,
      loans: INITIAL_LOANS,
      rewards: INITIAL_REWARDS,
      reservations: INITIAL_RESERVATIONS,
      transactions: INITIAL_TRANSACTIONS,
      donationIntents: INITIAL_DONATION_INTENTS,
    };
  }

  const [
    usersResult,
    booksResult,
    loansResult,
    rewardsResult,
    reservationsResult,
    transactionsResult,
    donationsResult,
  ] = await Promise.all([
    supabase
      .from('users')
      .select('*')
      .order('total_points', { ascending: false }),
    supabase.from('books').select('*').order('tombo', { ascending: true }),
    supabase.from('loans').select('*').order('due_date', { ascending: true }),
    supabase
      .from('rewards')
      .select('*')
      .order('points_cost', { ascending: true }),
    supabase
      .from('reward_reservations')
      .select('*')
      .order('created_at', { ascending: false }),
    supabase
      .from('point_transactions')
      .select('*')
      .order('created_at', { ascending: false }),
    supabase
      .from('donation_intents')
      .select('*')
      .order('created_at', { ascending: false }),
  ]);

  const firstError =
    usersResult.error ||
    booksResult.error ||
    loansResult.error ||
    rewardsResult.error ||
    reservationsResult.error ||
    transactionsResult.error ||
    donationsResult.error;

  if (firstError) {
    throw new Error(
      `Falha ao carregar dados do Supabase: ${firstError.message}`,
    );
  }

  const mappedUsers = ((usersResult.data ?? []) as UserRow[]).map(mapUserRow);

  return {
    users: mappedUsers.length > 0 ? mappedUsers : INITIAL_USERS,
    books: ((booksResult.data ?? []) as BookRow[]).map(mapBookRow),
    loans: ((loansResult.data ?? []) as LoanRow[]).map(mapLoanRow),
    rewards: ((rewardsResult.data ?? []) as RewardRow[]).map(mapRewardRow),
    reservations: (
      (reservationsResult.data ?? []) as RewardReservationRow[]
    ).map(mapRewardReservationRow),
    transactions: (
      (transactionsResult.data ?? []) as PointTransactionRow[]
    ).map(mapPointTransactionRow),
    donationIntents: (
      (donationsResult.data ?? []) as DonationIntentRow[]
    ).map(mapDonationIntentRow),
  };
}

/**
 * RN02: Persiste reserva de brinde, debita available_points (mantendo total_points),
 * reduz estoque em 1 e registra a transação no histórico.
 */
export async function persistRewardReservation(params: {
  user: User;
  reward: Reward;
  pickupCode: string;
  fallbackReservation: RewardReservation;
  fallbackTransaction: PointTransaction;
}): Promise<{
  reservation: RewardReservation;
  transaction: PointTransaction;
}> {
  const {
    user,
    reward,
    pickupCode,
    fallbackReservation,
    fallbackTransaction,
  } = params;

  if (!isSupabaseConfigured || !supabase) {
    return {
      reservation: fallbackReservation,
      transaction: fallbackTransaction,
    };
  }

  const nextAvailablePoints = Math.max(
    0,
    user.availablePoints - reward.pointsCost,
  );
  const nextStock = Math.max(0, reward.stock - 1);

  const [userUpdate, rewardUpdate, reservationInsert, transactionInsert] =
    await Promise.all([
      supabase
        .from('users')
        .update({ available_points: nextAvailablePoints })
        .eq('id', user.id),
      supabase
        .from('rewards')
        .update({ stock: nextStock })
        .eq('id', reward.id),
      supabase
        .from('reward_reservations')
        .insert({
          user_id: user.id,
          reward_id: reward.id,
          reward_title: reward.title,
          points_cost: reward.pointsCost,
          pickup_code: pickupCode,
          status: 'pending',
        })
        .select('*')
        .single(),
      supabase
        .from('point_transactions')
        .insert({
          user_id: user.id,
          type: 'reward_redemption',
          points: -reward.pointsCost,
          description: fallbackTransaction.description,
        })
        .select('*')
        .single(),
    ]);

  const firstError =
    userUpdate.error ||
    rewardUpdate.error ||
    reservationInsert.error ||
    transactionInsert.error;

  if (firstError) {
    throw new Error(`Não foi possível salvar a reserva: ${firstError.message}`);
  }

  return {
    reservation: mapRewardReservationRow(
      reservationInsert.data as RewardReservationRow,
    ),
    transaction: mapPointTransactionRow(
      transactionInsert.data as PointTransactionRow,
    ),
  };
}

/**
 * RN03: Persiste nova intenção de doação com status 'pending' aguardando triagem.
 */
export async function createDonationIntentRecord(
  userId: string,
  payload: NewDonationPayload,
  fallbackIntent: DonationIntent,
): Promise<DonationIntent> {
  if (!isSupabaseConfigured || !supabase) {
    return fallbackIntent;
  }

  const { data, error } = await supabase
    .from('donation_intents')
    .insert({
      user_id: userId,
      title: payload.title,
      author: payload.author,
      condition_notes: payload.conditionNotes,
      photo_url: payload.photoUrl,
      status: 'pending',
    })
    .select('*')
    .single();

  if (error) {
    throw new Error(
      `Não foi possível enviar a intenção de doação: ${error.message}`,
    );
  }

  return mapDonationIntentRow(data as DonationIntentRow);
}

/**
 * Admin: Aprova doação, soma pontos em total_points e available_points, recalcula nível e registra transação.
 */
export async function approveDonationIntentRecord(params: {
  intent: DonationIntent;
  donor: User | undefined;
  points: DonationPointsOption;
  fallbackTransaction: PointTransaction;
}): Promise<{ transaction: PointTransaction }> {
  const { intent, donor, points, fallbackTransaction } = params;

  if (!isSupabaseConfigured || !supabase) {
    return { transaction: fallbackTransaction };
  }

  const queries: Array<PromiseLike<{ error: { message: string } | null }>> = [
    supabase
      .from('donation_intents')
      .update({ status: 'approved', awarded_points: points })
      .eq('id', intent.id),
  ];

  if (donor) {
    const updatedTotalPoints = donor.totalPoints + points;
    const updatedAvailablePoints = donor.availablePoints + points;
    const updatedLevel = calculateReaderLevel(updatedTotalPoints);

    queries.push(
      supabase
        .from('users')
        .update({
          total_points: updatedTotalPoints,
          available_points: updatedAvailablePoints,
          level: updatedLevel,
        })
        .eq('id', donor.id),
    );
  }

  const [updateResults, transactionInsert] = await Promise.all([
    Promise.all(queries),
    supabase
      .from('point_transactions')
      .insert({
        user_id: intent.userId,
        type: 'donation_approved',
        points,
        description: fallbackTransaction.description,
      })
      .select('*')
      .single(),
  ]);

  const updateError = updateResults.find((res) => res.error)?.error;
  const firstError = updateError || transactionInsert.error;

  if (firstError) {
    throw new Error(
      `Não foi possível aprovar a doação no banco: ${firstError.message}`,
    );
  }

  return {
    transaction: mapPointTransactionRow(
      transactionInsert.data as PointTransactionRow,
    ),
  };
}

/**
 * Admin: Rejeita intenção de doação registrando o motivo sem creditar pontos.
 */
export async function rejectDonationIntentRecord(
  intentId: string,
  reason: string,
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    return;
  }

  const { error } = await supabase
    .from('donation_intents')
    .update({ status: 'rejected', rejection_reason: reason })
    .eq('id', intentId);

  if (error) {
    throw new Error(
      `Não foi possível registrar a recusa da doação: ${error.message}`,
    );
  }
}

/**
 * Admin (RN01): Registra devolução do empréstimo, libera o livro no acervo,
 * credita pontos/nível do leitor e grava transação no histórico.
 */
export async function confirmLoanReturnRecord(params: {
  loan: Loan;
  reader: User | undefined;
  framing: ReturnFraming;
  earnedPoints: number;
  returnedAt: string;
  fallbackTransaction: PointTransaction;
}): Promise<{ transaction: PointTransaction }> {
  const { loan, reader, earnedPoints, returnedAt, fallbackTransaction } =
    params;

  if (!isSupabaseConfigured || !supabase) {
    return { transaction: fallbackTransaction };
  }

  const queries: Array<PromiseLike<{ error: { message: string } | null }>> = [
    supabase
      .from('loans')
      .update({ status: 'returned', returned_at: returnedAt })
      .eq('id', loan.id),
    supabase
      .from('books')
      .update({ status: 'available', updated_at: returnedAt })
      .eq('id', loan.bookId),
  ];

  if (earnedPoints > 0 && reader) {
    const updatedTotalPoints = reader.totalPoints + earnedPoints;
    const updatedAvailablePoints = reader.availablePoints + earnedPoints;
    const updatedLevel = calculateReaderLevel(updatedTotalPoints);

    queries.push(
      supabase
        .from('users')
        .update({
          total_points: updatedTotalPoints,
          available_points: updatedAvailablePoints,
          level: updatedLevel,
        })
        .eq('id', reader.id),
    );
  }

  const [updateResults, transactionInsert] = await Promise.all([
    Promise.all(queries),
    supabase
      .from('point_transactions')
      .insert({
        user_id: loan.userId,
        type: 'loan_return',
        points: earnedPoints,
        description: fallbackTransaction.description,
      })
      .select('*')
      .single(),
  ]);

  const updateError = updateResults.find((res) => res.error)?.error;
  const firstError = updateError || transactionInsert.error;

  if (firstError) {
    throw new Error(
      `Não foi possível salvar a devolução no banco: ${firstError.message}`,
    );
  }

  return {
    transaction: mapPointTransactionRow(
      transactionInsert.data as PointTransactionRow,
    ),
  };
}

/**
 * Admin: Confirma retirada presencial de um brinde reservado ('picked_up').
 */
export async function confirmReservationPickupRecord(
  reservationId: string,
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    return;
  }

  const { error } = await supabase
    .from('reward_reservations')
    .update({ status: 'picked_up' })
    .eq('id', reservationId);

  if (error) {
    throw new Error(
      `Não foi possível confirmar a retirada no banco: ${error.message}`,
    );
  }
}

/**
 * Admin: Atualiza estoque disponível de um brinde na vitrine.
 */
export async function updateRewardStockRecord(
  rewardId: string,
  nextStock: number,
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    return;
  }

  const { error } = await supabase
    .from('rewards')
    .update({ stock: Math.max(0, nextStock) })
    .eq('id', rewardId);

  if (error) {
    throw new Error(
      `Não foi possível atualizar o estoque no banco: ${error.message}`,
    );
  }
}

/**
 * Admin: Cadastra um novo brinde na vitrine retornando o registro com UUID gerado pelo banco.
 */
export async function createRewardRecord(
  payload: NewRewardPayload,
  fallbackReward: Reward,
): Promise<Reward> {
  if (!isSupabaseConfigured || !supabase) {
    return fallbackReward;
  }

  const { data, error } = await supabase
    .from('rewards')
    .insert({
      title: payload.title,
      description: payload.description,
      points_cost: payload.pointsCost,
      stock: payload.stock,
      image_url: payload.imageUrl,
    })
    .select('*')
    .single();

  if (error) {
    throw new Error(`Não foi possível cadastrar o brinde: ${error.message}`);
  }

  return mapRewardRow(data as RewardRow);
}

/**
 * Admin: Cadastra novo livro manualmente no acervo retornando o registro com UUID do banco.
 */
export async function createBookRecord(
  values: BookFormValues,
  fallbackBook: Book,
): Promise<Book> {
  if (!isSupabaseConfigured || !supabase) {
    return fallbackBook;
  }

  const { data, error } = await supabase
    .from('books')
    .insert({
      tombo: values.tombo,
      classification_code: values.classificationCode,
      title: values.title,
      author: values.author,
      category: values.category,
      synopsis: values.synopsis,
      status: values.status,
      cover_url: values.coverUrl,
    })
    .select('*')
    .single();

  if (error) {
    throw new Error(`Não foi possível cadastrar o livro: ${error.message}`);
  }

  return mapBookRow(data as BookRow);
}

/**
 * Admin: Atualiza um exemplar existente no acervo.
 */
export async function updateBookRecord(
  bookId: string,
  values: BookFormValues,
): Promise<Book | null> {
  if (!isSupabaseConfigured || !supabase) {
    return null;
  }

  const { data, error } = await supabase
    .from('books')
    .update({
      tombo: values.tombo,
      classification_code: values.classificationCode,
      title: values.title,
      author: values.author,
      category: values.category,
      synopsis: values.synopsis,
      status: values.status,
      cover_url: values.coverUrl,
      updated_at: new Date().toISOString(),
    })
    .eq('id', bookId)
    .select('*')
    .single();

  if (error) {
    throw new Error(`Não foi possível atualizar o livro: ${error.message}`);
  }

  return mapBookRow(data as BookRow);
}

/**
 * Admin: Remove um exemplar do acervo.
 */
export async function deleteBookRecord(bookId: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    return;
  }

  const { error } = await supabase.from('books').delete().eq('id', bookId);

  if (error) {
    throw new Error(`Não foi possível excluir o livro: ${error.message}`);
  }
}
