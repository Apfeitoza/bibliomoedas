import { useState } from 'react';
import type {
  DonationIntent,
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
  INITIAL_REWARDS,
  INITIAL_TRANSACTIONS,
  INITIAL_USERS,
} from './data/readerMockData';
import { ReaderLayout } from './components/layout/ReaderLayout';
import { BookCatalog } from './components/reader/BookCatalog';
import {
  DonationIntentForm,
  type NewDonationPayload,
} from './components/reader/DonationIntentForm';
import { HowItWorks } from './components/reader/HowItWorks';
import { ReaderDashboard } from './components/reader/ReaderDashboard';
import { RewardsStore } from './components/reader/RewardsStore';

/**
 * Aplicação principal — Etapa 3 (Visão do Leitor).
 * Gerencia a navegação por abas e os estados locais coerentes com as Regras de Negócio RN01–RN04.
 */
export function App() {
  // Aba ativa na navegação Mobile-First do leitor.
  const [activeTab, setActiveTab] = useState<ReaderTabId>('dashboard');

  // Estados locais inicializados a partir de src/data/books.json e mocks tipados.
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [rewards, setRewards] = useState<Reward[]>(INITIAL_REWARDS);
  const [reservations, setReservations] = useState<RewardReservation[]>([]);
  const [transactions, setTransactions] =
    useState<PointTransaction[]>(INITIAL_TRANSACTIONS);
  const [donationIntents, setDonationIntents] = useState<DonationIntent[]>(
    INITIAL_DONATION_INTENTS,
  );

  const currentUser =
    users.find((user) => user.id === INITIAL_CURRENT_USER_ID) ?? users[0];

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

    // Atualiza saldo disponível do leitor sem alterar totalPoints nem nível.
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

    // Reduz estoque do brinde em 1 unidade.
    setRewards((previousRewards) =>
      previousRewards.map((item) =>
        item.id === selectedReward.id
          ? { ...item, stock: Math.max(0, item.stock - 1) }
          : item,
      ),
    );

    // Registra a movimentação no histórico do leitor.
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

  // RN03 (Intenção de Doação): Registra intenção com status 'pending' (sem crédito automático de pontos).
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

  return (
    <ReaderLayout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      readerName={currentUser.name}
      availablePoints={currentUser.availablePoints}
    >
      {activeTab === 'dashboard' && (
        <ReaderDashboard
          currentUser={currentUser}
          users={users}
          loans={INITIAL_LOANS}
          books={INITIAL_BOOKS}
          transactions={transactions}
          onNavigateTab={setActiveTab}
        />
      )}

      {activeTab === 'catalog' && <BookCatalog books={INITIAL_BOOKS} />}

      {activeTab === 'rewards' && (
        <RewardsStore
          availablePoints={currentUser.availablePoints}
          totalPoints={currentUser.totalPoints}
          rewards={rewards}
          reservations={reservations}
          onConfirmReservation={handleConfirmReservation}
        />
      )}

      {activeTab === 'donations' && (
        <DonationIntentForm
          donationIntents={donationIntents.filter(
            (intent) => intent.userId === currentUser.id,
          )}
          onSubmitDonation={handleSubmitDonation}
        />
      )}

      {activeTab === 'how-it-works' && <HowItWorks />}
    </ReaderLayout>
  );
}

export default App;
