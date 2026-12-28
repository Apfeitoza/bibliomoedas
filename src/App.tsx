import { useEffect, useState } from 'react';
import { AlertCircle, BookOpen, Loader2, X } from 'lucide-react';
import { isSupabaseConfigured } from './lib/supabase';
import type {
  AdminTabId,
  AppViewMode,
  Book,
  DonationIntent,
  Loan,
  PointTransaction,
  ReaderTabId,
  Reward,
  RewardReservation,
  User,
} from './types/library';
import {
  INITIAL_BOOKS,
  INITIAL_CURRENT_USER_ID,
  INITIAL_DONATION_INTENTS,
  INITIAL_LOANS,
  INITIAL_RESERVATIONS,
  INITIAL_REWARDS,
  INITIAL_TRANSACTIONS,
  INITIAL_USERS,
} from './data/readerMockData';
import {
  approveDonationIntentRecord,
  confirmLoanReturnRecord,
  confirmReservationPickupRecord,
  createBookRecord,
  createDonationIntentRecord,
  createRewardRecord,
  deleteBookRecord,
  fetchInitialLibraryData,
  persistRewardReservation,
  rejectDonationIntentRecord,
  updateBookRecord,
  updateRewardStockRecord,
} from './services/libraryService';
import { calculateReaderLevel } from './utils/points';
import { AdminLayout } from './components/layout/AdminLayout';
import { ReaderLayout } from './components/layout/ReaderLayout';
import { Toast, type ToastVariant } from './components/ui/Toast';
import {
  BookCatalogManager,
  type BookFormValues,
} from './components/admin/BookCatalogManager';
import {
  DonationQueue,
  type DonationPointsOption,
} from './components/admin/DonationQueue';
import {
  LoanReturnsManager,
  type ReturnFraming,
} from './components/admin/LoanReturnsManager';
import {
  RewardsManager,
  type NewRewardPayload,
} from './components/admin/RewardsManager';
import { BookCatalog } from './components/reader/BookCatalog';
import {
  DonationIntentForm,
  type NewDonationPayload,
} from './components/reader/DonationIntentForm';
import { HowItWorks } from './components/reader/HowItWorks';
import { ReaderDashboard } from './components/reader/ReaderDashboard';
import { RewardsStore } from './components/reader/RewardsStore';

const SELECTED_READER_STORAGE_KEY = 'bibliomoedas_selected_reader_id';

/**
 * Aplicação principal — Visão do Leitor e Painel da Biblioteca integrados ao Supabase
 * (com fallback seguro para dados locais quando variáveis de ambiente não estão definidas).
 */
export function App() {
  // Controla a alternância entre "Visão do Leitor" e "Painel da Biblioteca" e suas respectivas abas.
  const [viewMode, setViewMode] = useState<AppViewMode>('reader');
  const [readerTab, setReaderTab] = useState<ReaderTabId>('dashboard');
  const [adminTab, setAdminTab] = useState<AdminTabId>('donations');

  // Leitor ativo selecionado para testes de usabilidade no MVP (persistido no navegador).
  const [selectedReaderId, setSelectedReaderId] = useState<string>(() => {
    try {
      return (
        window.localStorage.getItem(SELECTED_READER_STORAGE_KEY) ??
        INITIAL_CURRENT_USER_ID
      );
    } catch {
      return INITIAL_CURRENT_USER_ID;
    }
  });

  // Estados de carregamento inicial, alerta de sincronização e Toast flutuante acessível.
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [syncError, setSyncError] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<{
    id: number;
    variant: ToastVariant;
    message: string;
  } | null>(null);

  function showToast(variant: ToastVariant, message: string) {
    setToastMessage({
      id: Date.now(),
      variant,
      message,
    });
  }

  // Estados compartilhados entre Leitor e Biblioteca.
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [books, setBooks] = useState<Book[]>(INITIAL_BOOKS);
  const [loans, setLoans] = useState<Loan[]>(INITIAL_LOANS);
  const [rewards, setRewards] = useState<Reward[]>(INITIAL_REWARDS);
  const [reservations, setReservations] =
    useState<RewardReservation[]>(INITIAL_RESERVATIONS);
  const [transactions, setTransactions] =
    useState<PointTransaction[]>(INITIAL_TRANSACTIONS);
  const [donationIntents, setDonationIntents] = useState<DonationIntent[]>(
    INITIAL_DONATION_INTENTS,
  );

  // Carrega os dados iniciais do Supabase (ou do fallback local) na montagem da aplicação.
  useEffect(() => {
    let isMounted = true;

    async function loadLibraryData() {
      try {
        const snapshot = await fetchInitialLibraryData();
        if (!isMounted) {
          return;
        }
        setUsers(snapshot.users);
        setBooks(snapshot.books);
        setLoans(snapshot.loans);
        setRewards(snapshot.rewards);
        setReservations(snapshot.reservations);
        setTransactions(snapshot.transactions);
        setDonationIntents(snapshot.donationIntents);
        setSyncError('');
      } catch (error) {
        if (!isMounted) {
          return;
        }
        const message =
          error instanceof Error
            ? error.message
            : 'Não foi possível conectar ao banco de dados.';
        setSyncError(
          `${message} Exibindo dados locais para manter a navegação disponível.`,
        );
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadLibraryData();

    return () => {
      isMounted = false;
    };
  }, []);

  const readerUsers = users.filter((user) => user.role === 'reader');
  const currentUser =
    readerUsers.find((user) => user.id === selectedReaderId) ??
    readerUsers[0] ??
    users[0];

  function handleSelectReader(readerId: string) {
    setSelectedReaderId(readerId);
    try {
      window.localStorage.setItem(SELECTED_READER_STORAGE_KEY, readerId);
    } catch {
      // Ignora caso o armazenamento local esteja bloqueado no navegador
    }
  }

  function handleSyncFailure(error: unknown) {
    const message =
      error instanceof Error
        ? error.message
        : 'Falha ao sincronizar alteração com o banco de dados.';
    setSyncError(message);
    showToast('error', message);
  }

  // Soma Bibliomoedas em totalPoints e availablePoints e recalcula o nível automaticamente.
  function creditPointsToReader(userId: string, pointsToAdd: number) {
    if (pointsToAdd <= 0) {
      return;
    }

    setUsers((previousUsers) =>
      previousUsers.map((user) => {
        if (user.id !== userId) {
          return user;
        }
        const updatedTotalPoints = user.totalPoints + pointsToAdd;
        const updatedAvailablePoints = user.availablePoints + pointsToAdd;
        return {
          ...user,
          totalPoints: updatedTotalPoints,
          availablePoints: updatedAvailablePoints,
          level: calculateReaderLevel(updatedTotalPoints),
        };
      }),
    );
  }

  // RN02 (Resgate/Reserva de Brindes): Debita apenas availablePoints (mantendo totalPoints intacto),
  // reduz o estoque em 1, gera código de retirada e sincroniza UUIDs com o Supabase.
  function handleConfirmReservation(selectedReward: Reward): RewardReservation {
    setSyncError('');
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const pickupCode = `RET-${randomDigits}`;
    const nowIso = new Date().toISOString();
    const tempReservationId = `res-${Date.now()}`;
    const tempTransactionId = `tx-${Date.now()}`;

    const optimisticReservation: RewardReservation = {
      id: tempReservationId,
      userId: currentUser.id,
      rewardId: selectedReward.id,
      rewardTitle: selectedReward.title,
      pointsCost: selectedReward.pointsCost,
      pickupCode,
      status: 'pending',
      createdAt: nowIso,
    };

    const optimisticTransaction: PointTransaction = {
      id: tempTransactionId,
      userId: currentUser.id,
      type: 'reward_redemption',
      points: -selectedReward.pointsCost,
      description: `Reserva: ${selectedReward.title} (${pickupCode})`,
      createdAt: nowIso,
    };

    const userSnapshot = currentUser;
    const rewardSnapshot = selectedReward;

    setUsers((previousUsers) =>
      previousUsers.map((user) =>
        user.id === currentUser.id
          ? {
              ...user,
              availablePoints: Math.max(
                0,
                user.availablePoints - selectedReward.pointsCost,
              ),
            }
          : user,
      ),
    );

    setRewards((previousRewards) =>
      previousRewards.map((item) =>
        item.id === selectedReward.id
          ? { ...item, stock: Math.max(0, item.stock - 1) }
          : item,
      ),
    );

    setTransactions((previous) => [optimisticTransaction, ...previous]);
    setReservations((previous) => [optimisticReservation, ...previous]);
    showToast(
      'success',
      `Reserva confirmada! Código de retirada: ${pickupCode}`,
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });

    void persistRewardReservation({
      user: userSnapshot,
      reward: rewardSnapshot,
      pickupCode,
      fallbackReservation: optimisticReservation,
      fallbackTransaction: optimisticTransaction,
    })
      .then(({ reservation: savedReservation, transaction: savedTransaction }) => {
        setReservations((previous) =>
          previous.map((item) =>
            item.id === tempReservationId ? savedReservation : item,
          ),
        );
        setTransactions((previous) =>
          previous.map((item) =>
            item.id === tempTransactionId ? savedTransaction : item,
          ),
        );
      })
      .catch(handleSyncFailure);

    return optimisticReservation;
  }

  // RN03 (Intenção de Doação): Registra intenção 'pending' e sincroniza o UUID gerado pelo banco.
  function handleSubmitDonation(payload: NewDonationPayload) {
    setSyncError('');
    const tempIntentId = `don-${Date.now()}`;
    const optimisticIntent: DonationIntent = {
      id: tempIntentId,
      userId: currentUser.id,
      title: payload.title,
      author: payload.author,
      conditionNotes: payload.conditionNotes,
      photoUrl: payload.photoUrl,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    setDonationIntents((previous) => [optimisticIntent, ...previous]);
    showToast(
      'success',
      `Intenção de doação de "${payload.title}" enviada para triagem!`,
    );

    void createDonationIntentRecord(currentUser.id, payload, optimisticIntent)
      .then((savedIntent) => {
        setDonationIntents((previous) =>
          previous.map((item) =>
            item.id === tempIntentId ? savedIntent : item,
          ),
        );
      })
      .catch(handleSyncFailure);
  }

  // Admin 1A: Aprova doação creditando +B$ 10 ou +B$ 20, recalculando nível e persistindo no Supabase.
  function handleApproveDonation(
    intentId: string,
    points: DonationPointsOption,
  ) {
    const targetIntent = donationIntents.find((item) => item.id === intentId);
    if (!targetIntent || targetIntent.status !== 'pending') {
      return;
    }

    setSyncError('');
    const donorSnapshot = users.find((user) => user.id === targetIntent.userId);
    const nowIso = new Date().toISOString();
    const tempTransactionId = `tx-${Date.now()}`;

    const optimisticTransaction: PointTransaction = {
      id: tempTransactionId,
      userId: targetIntent.userId,
      type: 'donation_approved',
      points,
      description: `Doação aprovada: "${targetIntent.title}"`,
      createdAt: nowIso,
    };

    setDonationIntents((previous) =>
      previous.map((item) =>
        item.id === intentId
          ? { ...item, status: 'approved', awardedPoints: points }
          : item,
      ),
    );

    creditPointsToReader(targetIntent.userId, points);
    setTransactions((previous) => [optimisticTransaction, ...previous]);
    showToast(
      'success',
      `Doação de "${targetIntent.title}" aprovada (+B$ ${points})!`,
    );

    void approveDonationIntentRecord({
      intent: targetIntent,
      donor: donorSnapshot,
      points,
      fallbackTransaction: optimisticTransaction,
    })
      .then(({ transaction: savedTransaction }) => {
        setTransactions((previous) =>
          previous.map((item) =>
            item.id === tempTransactionId ? savedTransaction : item,
          ),
        );
      })
      .catch(handleSyncFailure);
  }

  // Admin 1B: Rejeita intenção de doação registrando o motivo no estado e no Supabase.
  function handleRejectDonation(intentId: string, reason: string) {
    const targetIntent = donationIntents.find((item) => item.id === intentId);
    setSyncError('');
    setDonationIntents((previous) =>
      previous.map((item) =>
        item.id === intentId
          ? { ...item, status: 'rejected', rejectionReason: reason }
          : item,
      ),
    );
    showToast(
      'success',
      targetIntent
        ? `Intenção de doação de "${targetIntent.title}" marcada como não aceita.`
        : 'Intenção de doação marcada como não aceita.',
    );

    void rejectDonationIntentRecord(intentId, reason).catch(handleSyncFailure);
  }

  // Admin 2: Dá baixa em empréstimo, libera o livro no acervo e persiste pontuação (RN01).
  function handleConfirmLoanReturn(loanId: string, framing: ReturnFraming) {
    const targetLoan = loans.find((item) => item.id === loanId);
    if (!targetLoan || targetLoan.status === 'returned') {
      return;
    }

    setSyncError('');
    const nowIso = new Date().toISOString();
    const borrowedBook = books.find((item) => item.id === targetLoan.bookId);
    const readerSnapshot = users.find((user) => user.id === targetLoan.userId);
    const bookTitle = borrowedBook ? borrowedBook.title : 'Exemplar do acervo';

    const pointsByFraming: Record<ReturnFraming, number> = {
      on_time: 5,
      early: 10,
      overdue: 0,
    };

    const descriptionByFraming: Record<ReturnFraming, string> = {
      on_time: `Devolução no prazo: "${bookTitle}"`,
      early: `Devolução antecipada (3+ dias): "${bookTitle}"`,
      overdue: `Devolução em atraso: "${bookTitle}"`,
    };

    const earnedPoints = pointsByFraming[framing];
    const tempTransactionId = `tx-${Date.now()}`;

    const optimisticTransaction: PointTransaction = {
      id: tempTransactionId,
      userId: targetLoan.userId,
      type: 'loan_return',
      points: earnedPoints,
      description: descriptionByFraming[framing],
      createdAt: nowIso,
    };

    setLoans((previous) =>
      previous.map((item) =>
        item.id === loanId
          ? { ...item, status: 'returned', returnedAt: nowIso }
          : item,
      ),
    );

    setBooks((previous) =>
      previous.map((book) =>
        book.id === targetLoan.bookId ? { ...book, status: 'available' } : book,
      ),
    );

    if (earnedPoints > 0) {
      creditPointsToReader(targetLoan.userId, earnedPoints);
    }

    setTransactions((previous) => [optimisticTransaction, ...previous]);
    showToast(
      'success',
      earnedPoints > 0
        ? `Devolução de "${bookTitle}" confirmada (+B$ ${earnedPoints})!`
        : `Devolução em atraso de "${bookTitle}" registrada (B$ 0).`,
    );

    void confirmLoanReturnRecord({
      loan: targetLoan,
      reader: readerSnapshot,
      framing,
      earnedPoints,
      returnedAt: nowIso,
      fallbackTransaction: optimisticTransaction,
    })
      .then(({ transaction: savedTransaction }) => {
        setTransactions((previous) =>
          previous.map((item) =>
            item.id === tempTransactionId ? savedTransaction : item,
          ),
        );
      })
      .catch(handleSyncFailure);
  }

  // Admin 3A: Confirma retirada presencial de brinde reservado no balcão.
  function handleConfirmReservationPickup(reservationId: string) {
    const targetReservation = reservations.find(
      (item) => item.id === reservationId,
    );
    setSyncError('');
    setReservations((previous) =>
      previous.map((item) =>
        item.id === reservationId ? { ...item, status: 'picked_up' } : item,
      ),
    );
    showToast(
      'success',
      targetReservation
        ? `Retirada do código ${targetReservation.pickupCode} confirmada!`
        : 'Retirada presencial do brinde confirmada!',
    );

    void confirmReservationPickupRecord(reservationId).catch(handleSyncFailure);
  }

  // Admin 3B: Ajusta unidades de estoque de um brinde (+1 / -1) e persiste no banco.
  function handleUpdateRewardStock(rewardId: string, delta: number) {
    const targetReward = rewards.find((item) => item.id === rewardId);
    if (!targetReward) {
      return;
    }

    setSyncError('');
    const nextStock = Math.max(0, targetReward.stock + delta);

    setRewards((previous) =>
      previous.map((item) =>
        item.id === rewardId ? { ...item, stock: nextStock } : item,
      ),
    );

    void updateRewardStockRecord(rewardId, nextStock).catch(handleSyncFailure);
  }

  // Admin 3C: Cadastra novo brinde na vitrine e sincroniza o UUID retornado pelo banco.
  function handleCreateReward(payload: NewRewardPayload) {
    setSyncError('');
    const tempRewardId = `rw-${Date.now()}`;
    const optimisticReward: Reward = {
      id: tempRewardId,
      title: payload.title,
      description: payload.description,
      pointsCost: payload.pointsCost,
      stock: payload.stock,
      imageUrl: payload.imageUrl,
    };

    setRewards((previous) => [...previous, optimisticReward]);
    showToast(
      'success',
      `Brinde "${payload.title}" adicionado à vitrine!`,
    );

    void createRewardRecord(payload, optimisticReward)
      .then((savedReward) => {
        setRewards((previous) =>
          previous.map((item) =>
            item.id === tempRewardId ? savedReward : item,
          ),
        );
      })
      .catch(handleSyncFailure);
  }

  // Admin 4A: Cadastra novo livro manualmente no acervo e sincroniza o UUID gerado pelo Supabase.
  function handleCreateBook(values: BookFormValues) {
    setSyncError('');
    const tempBookId = `bk-${Date.now()}`;
    const optimisticBook: Book = {
      id: tempBookId,
      ...values,
    };

    setBooks((previous) => [optimisticBook, ...previous]);
    showToast(
      'success',
      `Livro "${values.title}" cadastrado no acervo!`,
    );

    void createBookRecord(values, optimisticBook)
      .then((savedBook) => {
        setBooks((previous) =>
          previous.map((book) => (book.id === tempBookId ? savedBook : book)),
        );
      })
      .catch(handleSyncFailure);
  }

  // Admin 4B: Atualiza dados de um livro existente no estado e no Supabase.
  function handleUpdateBook(bookId: string, values: BookFormValues) {
    setSyncError('');
    setBooks((previous) =>
      previous.map((book) =>
        book.id === bookId ? { ...book, ...values } : book,
      ),
    );
    showToast(
      'success',
      `Dados do livro "${values.title}" atualizados!`,
    );

    void updateBookRecord(bookId, values)
      .then((savedBook) => {
        if (!savedBook) {
          return;
        }
        setBooks((previous) =>
          previous.map((book) => (book.id === bookId ? savedBook : book)),
        );
      })
      .catch(handleSyncFailure);
  }

  // Admin 4C: Remove livro do acervo após confirmação via Modal.
  function handleDeleteBook(bookId: string) {
    const deletedBook = books.find((book) => book.id === bookId);
    setSyncError('');
    setBooks((previous) => previous.filter((book) => book.id !== bookId));
    showToast(
      'success',
      deletedBook
        ? `Exemplar "${deletedBook.title}" removido do acervo.`
        : 'Exemplar removido do acervo.',
    );

    void deleteBookRecord(bookId).catch(handleSyncFailure);
  }

  // Contadores rápidos para os indicadores operacionais das abas administrativas.
  const pendingDonationsCount = donationIntents.filter(
    (intent) => intent.status === 'pending',
  ).length;
  const activeLoansCount = loans.filter(
    (loan) => loan.status === 'active' || loan.status === 'overdue',
  ).length;
  const pendingReservationsCount = reservations.filter(
    (res) => res.status === 'pending',
  ).length;

  // Bloco reutilizável de feedback de carregamento inicial e erro discreto de sincronização.
  const statusNotification = (
    <>
      {syncError && (
        <div
          role="alert"
          className="mb-5 bg-amber-50 border border-amber-300 rounded-lg p-3.5 flex items-start justify-between gap-3 text-amber-950"
        >
          <div className="flex items-start gap-2.5 text-xs sm:text-sm font-medium">
            <AlertCircle
              size={18}
              aria-hidden="true"
              className="text-amber-700 shrink-0 mt-0.5"
            />
            <span>{syncError}</span>
          </div>
          <button
            type="button"
            onClick={() => setSyncError('')}
            aria-label="Fechar aviso de sincronização"
            className="min-w-[44px] min-h-[44px] -my-2 -mr-2 inline-flex items-center justify-center rounded-md text-amber-800 hover:bg-amber-100 transition-colors shrink-0"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}

      {isLoading && (
        <div
          role="status"
          aria-live="polite"
          className="bg-white border border-slate-200 rounded-lg p-8 flex flex-col items-center justify-center gap-3 text-slate-700 shadow-sm"
        >
          <Loader2
            size={28}
            aria-hidden="true"
            className="text-primary animate-spin"
          />
          <p className="text-sm font-semibold">
            Carregando dados da biblioteca...
          </p>
        </div>
      )}
    </>
  );

  if (isSupabaseConfigured && isLoading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="min-h-screen bg-neutral text-slate-900 flex flex-col items-center justify-center gap-3 px-4 text-center"
      >
        <div className="w-12 h-12 rounded-xl bg-primary text-white flex items-center justify-center shadow-sm motion-safe:animate-pulse">
          <BookOpen size={26} aria-hidden="true" />
        </div>
        <h1 className="text-lg sm:text-xl font-bold text-primary-dark">
          Carregando Bibliomoedas...
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          Conectando ao acervo da Biblioteca Pública &ldquo;Nina Silva&rdquo;
        </p>
      </div>
    );
  }

  const activeToast = toastMessage ? (
    <Toast
      key={toastMessage.id}
      variant={toastMessage.variant}
      message={toastMessage.message}
      onClose={() => setToastMessage(null)}
    />
  ) : null;

  if (viewMode === 'admin') {
    return (
      <>
        <AdminLayout
          activeTab={adminTab}
          onTabChange={setAdminTab}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          pendingDonationsCount={pendingDonationsCount}
          activeLoansCount={activeLoansCount}
          pendingReservationsCount={pendingReservationsCount}
        >
          {statusNotification}

          {!isLoading && adminTab === 'donations' && (
            <DonationQueue
              donationIntents={donationIntents}
              users={users}
              onApproveDonation={handleApproveDonation}
              onRejectDonation={handleRejectDonation}
            />
          )}

          {!isLoading && adminTab === 'returns' && (
            <LoanReturnsManager
              loans={loans}
              books={books}
              users={users}
              onConfirmReturn={handleConfirmLoanReturn}
            />
          )}

          {!isLoading && adminTab === 'rewards' && (
            <RewardsManager
              rewards={rewards}
              reservations={reservations}
              users={users}
              onConfirmPickup={handleConfirmReservationPickup}
              onUpdateStock={handleUpdateRewardStock}
              onCreateReward={handleCreateReward}
            />
          )}

          {!isLoading && adminTab === 'catalog' && (
            <BookCatalogManager
              books={books}
              onCreateBook={handleCreateBook}
              onUpdateBook={handleUpdateBook}
              onDeleteBook={handleDeleteBook}
            />
          )}
        </AdminLayout>
        {activeToast}
      </>
    );
  }

  return (
    <>
      <ReaderLayout
        activeTab={readerTab}
        onTabChange={setReaderTab}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        readerName={currentUser.name}
        availablePoints={currentUser.availablePoints}
        readers={readerUsers}
        selectedReaderId={currentUser.id}
        onSelectReader={handleSelectReader}
      >
        {statusNotification}

        {!isLoading && readerTab === 'dashboard' && (
          <ReaderDashboard
            currentUser={currentUser}
            users={readerUsers}
            loans={loans}
            books={books}
            transactions={transactions}
            onNavigateTab={setReaderTab}
          />
        )}

        {!isLoading && readerTab === 'catalog' && <BookCatalog books={books} />}

        {!isLoading && readerTab === 'rewards' && (
          <RewardsStore
            availablePoints={currentUser.availablePoints}
            totalPoints={currentUser.totalPoints}
            rewards={rewards}
            reservations={reservations.filter(
              (res) => res.userId === currentUser.id,
            )}
            onConfirmReservation={handleConfirmReservation}
          />
        )}

        {!isLoading && readerTab === 'donations' && (
          <DonationIntentForm
            donationIntents={donationIntents.filter(
              (intent) => intent.userId === currentUser.id,
            )}
            onSubmitDonation={handleSubmitDonation}
            onValidationError={(message) => showToast('error', message)}
          />
        )}

        {!isLoading && readerTab === 'how-it-works' && <HowItWorks />}
      </ReaderLayout>
      {activeToast}
    </>
  );
}

export default App;
