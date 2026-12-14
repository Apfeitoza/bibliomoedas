import { useState } from 'react';
import {
  ArrowUpRight,
  Award,
  BookMarked,
  CalendarClock,
  Check,
  Coins,
  Copy,
  History,
  QrCode,
  Trophy,
} from 'lucide-react';
import type {
  Book,
  Loan,
  PointTransaction,
  ReaderTabId,
  User,
} from '../../types/library';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

// Propriedades do Painel do Leitor: recebe dados do leitor logado, empréstimos, ranking e histórico.
export interface ReaderDashboardProps {
  currentUser: User;
  users: User[];
  loans: Loan[];
  books: Book[];
  transactions: PointTransaction[];
  onNavigateTab: (tab: ReaderTabId) => void;
}

const LEVEL_LABELS: Record<User['level'], string> = {
  bronze: 'Bronze',
  silver: 'Prata',
  gold: 'Ouro',
  diamond: 'Diamante',
};

const LOAN_STATUS_LABELS: Record<Loan['status'], string> = {
  active: 'Em dia',
  returned: 'Devolvido',
  overdue: 'Atrasado',
};

// Calcula o progresso percentual e pontos restantes para o próximo nível (RN01).
function getLevelProgress(totalPoints: number): {
  nextLevelLabel: string | null;
  pointsRemaining: number;
  progressPercent: number;
} {
  if (totalPoints < 50) {
    return {
      nextLevelLabel: 'Prata (50 pts)',
      pointsRemaining: 50 - totalPoints,
      progressPercent: Math.round((totalPoints / 50) * 100),
    };
  }
  if (totalPoints < 100) {
    return {
      nextLevelLabel: 'Ouro (100 pts)',
      pointsRemaining: 100 - totalPoints,
      progressPercent: Math.round(((totalPoints - 50) / 50) * 100),
    };
  }
  if (totalPoints < 200) {
    return {
      nextLevelLabel: 'Diamante (200 pts)',
      pointsRemaining: 200 - totalPoints,
      progressPercent: Math.round(((totalPoints - 100) / 100) * 100),
    };
  }
  return {
    nextLevelLabel: null,
    pointsRemaining: 0,
    progressPercent: 100,
  };
}

// Extrai até duas iniciais do nome do leitor para exibir no avatar acessível.
function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatDatePtBr(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

/**
 * Tela 1: Painel do Leitor (Dashboard) com perfil, saldos separados (RN01/RN02),
 * empréstimos ativos, ranking geral ordenado por totalPoints e QR Code de acesso rápido.
 */
export function ReaderDashboard({
  currentUser,
  users,
  loans,
  books,
  transactions,
  onNavigateTab,
}: ReaderDashboardProps) {
  // Controla fallback visual do QR Code caso o dispositivo esteja sem internet.
  const [qrImageFailed, setQrImageFailed] = useState<boolean>(false);
  // Controla feedback temporário ao copiar o link rápido da aplicação.
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  const appUrl =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://bibliomoedas.app';

  const qrCodeSrc = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&margin=8&data=${encodeURIComponent(
    appUrl,
  )}`;

  const levelProgress = getLevelProgress(currentUser.totalPoints);

  // Filtra apenas empréstimos ativos ou atrasados do leitor logado.
  const activeReaderLoans = loans.filter(
    (loan) => loan.userId === currentUser.id && loan.status !== 'returned',
  );

  // Ordena leitores decrescentemente pelos Pontos Totais (RN01).
  const rankedReaders = [...users]
    .filter((user) => user.role === 'reader')
    .sort((first, second) => second.totalPoints - first.totalPoints);

  // Últimas movimentações do leitor ordenadas da mais recente para a mais antiga.
  const recentTransactions = [...transactions]
    .filter((tx) => tx.userId === currentUser.id)
    .sort(
      (first, second) =>
        new Date(second.createdAt).getTime() -
        new Date(first.createdAt).getTime(),
    )
    .slice(0, 5);

  async function handleCopyAppLink() {
    try {
      await navigator.clipboard.writeText(appUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      setCopiedLink(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Cabeçalho da seção */}
      <div>
        <h1 className="text-2xl font-bold text-primary-dark">
          Olá, {currentUser.name.split(' ')[0]}!
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Acompanhe suas Bibliomoedas, empréstimos ativos e posição no ranking da
          biblioteca.
        </p>
      </div>

      {/* Bloco de Perfil + Saldos Separados (RN01 / RN02) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card as="section" className="lg:col-span-5 flex flex-col justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              className="w-14 h-14 rounded-full bg-primary-dark text-white font-bold text-lg flex items-center justify-center shrink-0 border-2 border-primary"
              aria-hidden="true"
            >
              {getInitials(currentUser.name)}
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {currentUser.name}
              </h2>
              <p className="text-xs text-slate-600 truncate">
                {currentUser.email}
              </p>
              <div className="mt-2">
                <Badge level={currentUser.level}>
                  Nível {LEVEL_LABELS[currentUser.level]}
                </Badge>
              </div>
            </div>
          </div>

          {/* Barra de progresso para o próximo nível */}
          <div className="bg-neutral rounded-md p-3 border border-slate-200">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1.5">
              <span>Progresso de Nível</span>
              <span>
                {levelProgress.nextLevelLabel
                  ? `Faltam ${levelProgress.pointsRemaining} pts para ${levelProgress.nextLevelLabel}`
                  : 'Nível máximo atingido!'}
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Progresso para o próximo nível de leitor"
              aria-valuenow={levelProgress.progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden"
            >
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${levelProgress.progressPercent}%` }}
              />
            </div>
          </div>
        </Card>

        {/* Cards separados: Saldo Disponível vs. Pontos Totais */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Card
            as="section"
            className="border-l-4 border-l-primary flex flex-col justify-between gap-3"
          >
            <div>
              <div className="flex items-center justify-between text-primary">
                <span className="text-xs font-bold uppercase tracking-wide">
                  Saldo Disponível
                </span>
                <Coins size={20} aria-hidden="true" />
              </div>
              <p className="text-3xl font-extrabold text-primary-dark mt-2">
                B$ {currentUser.availablePoints}
              </p>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Usado para reservar brindes na vitrine. Diminui apenas quando
                você confirma um resgate.
              </p>
            </div>
            <div>
              <Button
                type="button"
                variant="secondary"
                onClick={() => onNavigateTab('rewards')}
                className="w-full md:w-auto"
              >
                <span className="inline-flex items-center justify-center gap-1.5">
                  <span>Trocar por brindes</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </span>
              </Button>
            </div>
          </Card>

          <Card
            as="section"
            className="border-l-4 border-l-diamond flex flex-col justify-between gap-3"
          >
            <div>
              <div className="flex items-center justify-between text-slate-700">
                <span className="text-xs font-bold uppercase tracking-wide">
                  Pontos Totais Acumulados
                </span>
                <Award size={20} aria-hidden="true" className="text-diamond" />
              </div>
              <p className="text-3xl font-extrabold text-slate-900 mt-2">
                {currentUser.totalPoints} pts
              </p>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Definem seu Nível ({LEVEL_LABELS[currentUser.level]}) e sua
                posição no Ranking Geral. Nunca diminuem com resgates!
              </p>
            </div>
            <p className="text-xs font-semibold text-primary-dark bg-neutral px-2.5 py-1.5 rounded border border-slate-200">
              Resgates de brindes preservam seu nível e ranking.
            </p>
          </Card>
        </div>
      </div>

      {/* Empréstimos Ativos do Leitor */}
      <Card as="section">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <BookMarked
              size={20}
              aria-hidden="true"
              className="text-primary"
            />
            <h2 className="text-lg font-bold text-primary-dark">
              Meus Empréstimos Ativos
            </h2>
          </div>
          <span className="text-xs font-medium text-slate-600">
            Devolva 3+ dias antes e ganhe +B$ 10!
          </span>
        </div>

        {activeReaderLoans.length === 0 ? (
          <div className="bg-neutral rounded-md p-4 border border-slate-200 text-sm text-slate-600 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <p>Você não possui empréstimos ativos no momento.</p>
            <Button
              type="button"
              variant="secondary"
              onClick={() => onNavigateTab('catalog')}
              className="w-full md:w-auto"
            >
              Explorar catálogo
            </Button>
          </div>
        ) : (
          <ul className="divide-y divide-slate-200">
            {activeReaderLoans.map((loan) => {
              const borrowedBook = books.find((item) => item.id === loan.bookId);
              return (
                <li
                  key={loan.id}
                  className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-bold text-slate-900">
                      {borrowedBook ? borrowedBook.title : 'Exemplar do acervo'}
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {borrowedBook
                        ? `${borrowedBook.author} • Tombo ${borrowedBook.tombo}`
                        : `Código ${loan.bookId}`}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 bg-neutral px-2.5 py-1 rounded border border-slate-200">
                      <CalendarClock size={14} aria-hidden="true" />
                      <span>
                        Devolução até {formatDatePtBr(loan.dueDate)}
                      </span>
                    </span>
                    <Badge status={loan.status}>
                      {LOAN_STATUS_LABELS[loan.status]}
                    </Badge>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      {/* Grid Inferior: Ranking Geral + Histórico e QR Code */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Ranking Geral de Leitores */}
        <Card as="section" className="lg:col-span-7">
          <div className="flex items-center gap-2 mb-4">
            <Trophy size={20} aria-hidden="true" className="text-primary" />
            <h2 className="text-lg font-bold text-primary-dark">
              Ranking Geral de Leitores
            </h2>
          </div>

          <ol className="flex flex-col gap-2.5">
            {rankedReaders.map((reader, index) => {
              const isCurrentReader = reader.id === currentUser.id;
              return (
                <li
                  key={reader.id}
                  className={[
                    'flex items-center justify-between gap-3 p-3 rounded-md border',
                    isCurrentReader
                      ? 'bg-blue-50/70 border-primary'
                      : 'bg-neutral border-slate-200',
                  ].join(' ')}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={[
                        'w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0',
                        index === 0
                          ? 'bg-gold text-slate-900'
                          : 'bg-white border border-slate-300 text-slate-700',
                      ].join(' ')}
                    >
                      {index + 1}º
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {reader.name}{' '}
                        {isCurrentReader && (
                          <span className="text-xs font-semibold text-primary">
                            (Você)
                          </span>
                        )}
                      </p>
                      <div className="mt-1">
                        <Badge level={reader.level}>
                          {LEVEL_LABELS[reader.level]}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <span className="text-sm font-extrabold text-primary-dark whitespace-nowrap">
                    {reader.totalPoints} pts
                  </span>
                </li>
              );
            })}
          </ol>
        </Card>

        {/* Coluna lateral: Movimentações Recentes + QR Code Rápido */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <Card as="section">
            <div className="flex items-center gap-2 mb-3">
              <History size={18} aria-hidden="true" className="text-primary" />
              <h2 className="text-base font-bold text-primary-dark">
                Últimas Movimentações
              </h2>
            </div>

            {recentTransactions.length === 0 ? (
              <p className="text-xs text-slate-600">
                Nenhuma movimentação registrada ainda.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 text-xs">
                {recentTransactions.map((tx) => {
                  const isPositive = tx.points >= 0;
                  return (
                    <li
                      key={tx.id}
                      className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-800 truncate">
                          {tx.description}
                        </p>
                        <p className="text-slate-500">
                          {formatDatePtBr(tx.createdAt)}
                        </p>
                      </div>
                      <span
                        className={[
                          'font-bold whitespace-nowrap px-2 py-0.5 rounded',
                          isPositive
                            ? 'text-emerald-800 bg-emerald-50'
                            : 'text-rose-800 bg-rose-50',
                        ].join(' ')}
                      >
                        {isPositive ? `+B$ ${tx.points}` : `-B$ ${Math.abs(tx.points)}`}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          {/* Bloco de Acesso Rápido via QR Code */}
          <Card as="section">
            <div className="flex items-center gap-2 mb-2">
              <QrCode size={18} aria-hidden="true" className="text-primary" />
              <h2 className="text-base font-bold text-primary-dark">
                Acesso Rápido via QR Code
              </h2>
            </div>
            <p className="text-xs text-slate-600 mb-3">
              Aponte a câmera do celular para acessar o catálogo e seu saldo de
              Bibliomoedas diretamente na biblioteca:
            </p>

            <div className="flex flex-col items-center gap-3 bg-neutral p-4 rounded-md border border-slate-200">
              {!qrImageFailed ? (
                <img
                  src={qrCodeSrc}
                  alt={`QR Code para acessar a aplicação em ${appUrl}`}
                  width={144}
                  height={144}
                  onError={() => setQrImageFailed(true)}
                  className="w-36 h-36 rounded bg-white p-1 border border-slate-200"
                />
              ) : (
                <div
                  role="img"
                  aria-label={`Representação visual de QR Code apontando para ${appUrl}`}
                  className="w-36 h-36 rounded bg-white border border-slate-300 flex flex-col items-center justify-center p-3 text-slate-800"
                >
                  <QrCode size={88} aria-hidden="true" />
                  <span className="text-[10px] font-semibold text-slate-600 mt-1">
                    QR Code Local
                  </span>
                </div>
              )}

              <p className="text-xs font-mono text-slate-700 break-all text-center">
                {appUrl}
              </p>

              <Button
                type="button"
                variant="secondary"
                onClick={handleCopyAppLink}
                className="w-full md:w-auto"
              >
                <span className="inline-flex items-center justify-center gap-1.5 text-xs">
                  {copiedLink ? (
                    <>
                      <Check size={15} aria-hidden="true" />
                      <span>Link copiado!</span>
                    </>
                  ) : (
                    <>
                      <Copy size={15} aria-hidden="true" />
                      <span>Copiar link da aplicação</span>
                    </>
                  )}
                </span>
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
