import { useState } from 'react';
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
import { calculateReaderLevel } from './utils/points';
import { AdminLayout } from './components/layout/AdminLayout';
import { ReaderLayout } from './components/layout/ReaderLayout';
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

/**
 * Aplicação principal — Visão do Leitor e Painel da Biblioteca com estado compartilhado.
 * Toda ação administrativa reflete imediatamente no saldo, nível, histórico e catálogo do leitor.
 */
export function App() {
  // Controla a alternância entre "Visão do Leitor" e "Painel da Biblioteca" e suas respectivas abas.
  const [viewMode, setViewMode] = useState<AppViewMode>('reader');
  const [readerTab, setReaderTab] = useState<ReaderTabId>('dashboard');
  const [adminTab, setAdminTab] = useState<AdminTabId>('donations');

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

  const currentUser =
    users.find((user) => user.id === INITIAL_CURRENT_USER_ID) ?? users[0];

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
  // reduz o estoque em 1 e gera código de retirada presencial.
  function handleConfirmReservation(selectedReward: Reward): RewardReservation {
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const pickupCode = `RET-${randomDigits}`;
    const nowIso = new Date().toISOString();

    const newReservation: RewardReservation = {
      id: `res-${Date.now()}`,
      userId: currentUser.id,
      rewardId: selectedReward.id,
      rewardTitle: selectedReward.title,
      pointsCost: selectedReward.pointsCost,
      pickupCode,
      status: 'pending',
      createdAt: nowIso,
    };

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

    const newTransaction: PointTransaction = {
      id: `tx-${Date.now()}`,
      userId: currentUser.id,
      type: 'reward_redemption',
      points: -selectedReward.pointsCost,
      description: `Reserva: ${selectedReward.title} (${pickupCode})`,
      createdAt: nowIso,
    };

    setTransactions((previous) => [newTransaction, ...previous]);
    setReservations((previous) => [newReservation, ...previous]);

    return newReservation;
  }

  // RN03 (Intenção de Doação): Registra intenção com status 'pending' aguardando triagem da equipe.
  function handleSubmitDonation(payload: NewDonationPayload) {
    const newIntent: DonationIntent = {
      id: `don-${Date.now()}`,
      userId: currentUser.id,
      title: payload.title,
      author: payload.author,
      conditionNotes: payload.conditionNotes,
      photoUrl: payload.photoUrl,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    setDonationIntents((previous) => [newIntent, ...previous]);
  }

  // Admin 1A: Aprova doação creditando +B$ 10 ou +B$ 20, recalculando nível e registrando histórico.
  function handleApproveDonation(
    intentId: string,
    points: DonationPointsOption,
  ) {
    const targetIntent = donationIntents.find((item) => item.id === intentId);
    if (!targetIntent || targetIntent.status !== 'pending') {
      return;
    }

    const nowIso = new Date().toISOString();

    setDonationIntents((previous) =>
      previous.map((item) =>
        item.id === intentId
          ? { ...item, status: 'approved', awardedPoints: points }
          : item,
      ),
    );

    creditPointsToReader(targetIntent.userId, points);

    const newTransaction: PointTransaction = {
      id: `tx-${Date.now()}`,
      userId: targetIntent.userId,
      type: 'donation_approved',
      points,
      description: `Doação aprovada: "${targetIntent.title}"`,
      createdAt: nowIso,
    };

    setTransactions((previous) => [newTransaction, ...previous]);
  }

  // Admin 1B: Rejeita intenção de doação registrando o motivo, sem creditar pontos.
  function handleRejectDonation(intentId: string, reason: string) {
    setDonationIntents((previous) =>
      previous.map((item) =>
        item.id === intentId
          ? { ...item, status: 'rejected', rejectionReason: reason }
          : item,
      ),
    );
  }

  // Admin 2: Dá baixa em empréstimo, libera o livro no acervo e aplica pontuação oficial (RN01).
  function handleConfirmLoanReturn(loanId: string, framing: ReturnFraming) {
    const targetLoan = loans.find((item) => item.id === loanId);
    if (!targetLoan || targetLoan.status === 'returned') {
      return;
    }

    const nowIso = new Date().toISOString();
    const borrowedBook = books.find((item) => item.id === targetLoan.bookId);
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

    const newTransaction: PointTransaction = {
      id: `tx-${Date.now()}`,
      userId: targetLoan.userId,
      type: 'loan_return',
      points: earnedPoints,
      description: descriptionByFraming[framing],
      createdAt: nowIso,
    };

    setTransactions((previous) => [newTransaction, ...previous]);
  }

  // Admin 3A: Confirma retirada presencial de brinde reservado no balcão.
  function handleConfirmReservationPickup(reservationId: string) {
    setReservations((previous) =>
      previous.map((item) =>
        item.id === reservationId ? { ...item, status: 'picked_up' } : item,
      ),
    );
  }

  // Admin 3B: Ajusta unidades de estoque de um brinde (+1 / -1).
  function handleUpdateRewardStock(rewardId: string, delta: number) {
    setRewards((previous) =>
      previous.map((item) =>
        item.id === rewardId
          ? { ...item, stock: Math.max(0, item.stock + delta) }
          : item,
      ),
    );
  }

  // Admin 3C: Cadastra novo brinde na vitrine.
  function handleCreateReward(payload: NewRewardPayload) {
    const newReward: Reward = {
      id: `rw-${Date.now()}`,
      title: payload.title,
      description: payload.description,
      pointsCost: payload.pointsCost,
      stock: payload.stock,
      imageUrl: '',
    };

    setRewards((previous) => [...previous, newReward]);
  }

  // Admin 4A: Cadastra novo livro manualmente no acervo.
  function handleCreateBook(values: BookFormValues) {
    const newBook: Book = {
      id: `bk-${Date.now()}`,
      coverUrl: '',
      ...values,
    };

    setBooks((previous) => [newBook, ...previous]);
  }

  // Admin 4B: Atualiza dados de um livro existente no acervo.
  function handleUpdateBook(bookId: string, values: BookFormValues) {
    setBooks((previous) =>
      previous.map((book) =>
        book.id === bookId ? { ...book, ...values } : book,
      ),
    );
  }

  // Admin 4C: Remove livro do acervo após confirmação via Modal.
  function handleDeleteBook(bookId: string) {
    setBooks((previous) => previous.filter((book) => book.id !== bookId));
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

  if (viewMode === 'admin') {
    return (
      <AdminLayout
        activeTab={adminTab}
        onTabChange={setAdminTab}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        pendingDonationsCount={pendingDonationsCount}
        activeLoansCount={activeLoansCount}
        pendingReservationsCount={pendingReservationsCount}
      >
        {adminTab === 'donations' && (
          <DonationQueue
            donationIntents={donationIntents}
            users={users}
            onApproveDonation={handleApproveDonation}
            onRejectDonation={handleRejectDonation}
          />
        )}

        {adminTab === 'returns' && (
          <LoanReturnsManager
            loans={loans}
            books={books}
            users={users}
            onConfirmReturn={handleConfirmLoanReturn}
          />
        )}

        {adminTab === 'rewards' && (
          <RewardsManager
            rewards={rewards}
            reservations={reservations}
            users={users}
            onConfirmPickup={handleConfirmReservationPickup}
            onUpdateStock={handleUpdateRewardStock}
            onCreateReward={handleCreateReward}
          />
        )}

        {adminTab === 'catalog' && (
          <BookCatalogManager
            books={books}
            onCreateBook={handleCreateBook}
            onUpdateBook={handleUpdateBook}
            onDeleteBook={handleDeleteBook}
          />
        )}
      </AdminLayout>
    );
  }

  return (
    <ReaderLayout
      activeTab={readerTab}
      onTabChange={setReaderTab}
      viewMode={viewMode}
      onViewModeChange={setViewMode}
      readerName={currentUser.name}
      availablePoints={currentUser.availablePoints}
    >
      {readerTab === 'dashboard' && (
        <ReaderDashboard
          currentUser={currentUser}
          users={users}
          loans={loans}
          books={books}
          transactions={transactions}
          onNavigateTab={setReaderTab}
        />
      )}

      {readerTab === 'catalog' && <BookCatalog books={books} />}

      {readerTab === 'rewards' && (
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

      {readerTab === 'donations' && (
        <DonationIntentForm
          donationIntents={donationIntents.filter(
            (intent) => intent.userId === currentUser.id,
          )}
          onSubmitDonation={handleSubmitDonation}
        />
      )}

      {readerTab === 'how-it-works' && <HowItWorks />}
    </ReaderLayout>
  );
}

export default App;
