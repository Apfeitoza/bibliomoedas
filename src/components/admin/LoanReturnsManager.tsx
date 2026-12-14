import { useState } from 'react';
import {
  BookCheck,
  CalendarClock,
  CheckCircle2,
  History,
  User as UserIcon,
} from 'lucide-react';
import type { Book, Loan, User } from '../../types/library';
import { READER_LEVEL_LABELS } from '../../utils/points';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Select, type SelectOption } from '../ui/Select';

// Enquadramentos oficiais de devolução no programa Bibliomoedas.
export type ReturnFraming = 'on_time' | 'early' | 'overdue';

// Propriedades da aba Devoluções e Pontos do Painel da Biblioteca.
export interface LoanReturnsManagerProps {
  loans: Loan[];
  books: Book[];
  users: User[];
  onConfirmReturn: (loanId: string, framing: ReturnFraming) => void;
}

const RETURN_FRAMING_INFO: Record<
  ReturnFraming,
  { label: string; points: number }
> = {
  on_time: {
    label: 'No prazo (+B$ 5)',
    points: 5,
  },
  early: {
    label: 'Antecipada 3+ dias (+B$ 10)',
    points: 10,
  },
  overdue: {
    label: 'Em atraso (B$ 0 — não gera pontos e pode resultar em suspensão)',
    points: 0,
  },
};

const RETURN_FRAMING_OPTIONS: SelectOption[] = [
  { value: 'on_time', label: RETURN_FRAMING_INFO.on_time.label },
  { value: 'early', label: RETURN_FRAMING_INFO.early.label },
  { value: 'overdue', label: RETURN_FRAMING_INFO.overdue.label },
];

function formatDatePtBr(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

/**
 * Aba 2 do Admin: Registro de Devoluções e Crédito Automático de Bibliomoedas.
 * Atualiza o empréstimo para devolvido, libera o livro no catálogo e recalcula pontos/nível do leitor.
 */
export function LoanReturnsManager({
  loans,
  books,
  users,
  onConfirmReturn,
}: LoanReturnsManagerProps) {
  // Armazena o enquadramento selecionado por empréstimo antes de confirmar a baixa.
  const [selectedFramingByLoanId, setSelectedFramingByLoanId] = useState<
    Record<string, ReturnFraming>
  >({});
  // Feedback anunciado via aria-live após registrar uma devolução.
  const [feedbackMessage, setFeedbackMessage] = useState<string>('');

  const openLoans = loans.filter(
    (loan) => loan.status === 'active' || loan.status === 'overdue',
  );
  const completedLoans = loans.filter((loan) => loan.status === 'returned');

  function getFramingForLoan(loan: Loan): ReturnFraming {
    if (selectedFramingByLoanId[loan.id]) {
      return selectedFramingByLoanId[loan.id];
    }
    return loan.status === 'overdue' ? 'overdue' : 'on_time';
  }

  function handleFramingChange(loanId: string, framing: ReturnFraming) {
    setSelectedFramingByLoanId((previous) => ({
      ...previous,
      [loanId]: framing,
    }));
  }

  function handleConfirm(loan: Loan) {
    const framing = getFramingForLoan(loan);
    const points = RETURN_FRAMING_INFO[framing].points;
    const reader = users.find((user) => user.id === loan.userId);
    const book = books.find((item) => item.id === loan.bookId);

    onConfirmReturn(loan.id, framing);

    const bookTitle = book ? `"${book.title}"` : 'o exemplar';
    const readerName = reader ? reader.name : 'o leitor';

    if (points > 0) {
      setFeedbackMessage(
        `Devolução de ${bookTitle} registrada! Exemplar disponível no acervo e +B$ ${points} creditados para ${readerName}.`,
      );
    } else {
      setFeedbackMessage(
        `Devolução em atraso de ${bookTitle} registrada para ${readerName} (B$ 0 creditados). Exemplar liberado no acervo.`,
      );
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-primary-dark">
          Validação de Devoluções e Pontos
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Registre a devolução presencial dos exemplares emprestados para
          liberar o livro no catálogo e creditar as Bibliomoedas correspondentes.
        </p>
      </div>

      {/* Feedback acessível de baixa realizada */}
      {feedbackMessage && (
        <div
          role="status"
          aria-live="polite"
          className="bg-emerald-50 border border-emerald-300 rounded-lg p-3.5 flex items-center gap-2.5 text-sm font-semibold text-emerald-950"
        >
          <CheckCircle2
            size={20}
            aria-hidden="true"
            className="text-emerald-700 shrink-0"
          />
          <span>{feedbackMessage}</span>
        </div>
      )}

      {/* Lista de empréstimos em aberto (ativos ou atrasados) */}
      <section aria-label="Empréstimos aguardando devolução" className="flex flex-col gap-3">
        <h2 className="text-lg font-bold text-primary-dark flex items-center gap-2">
          <BookCheck size={20} aria-hidden="true" className="text-primary" />
          <span>Empréstimos em Aberto ({openLoans.length})</span>
        </h2>

        {openLoans.length === 0 ? (
          <Card className="text-sm text-slate-600 py-6 text-center">
            Todos os empréstimos foram devolvidos! Nenhum exemplar pendente no
            momento.
          </Card>
        ) : (
          <div className="flex flex-col gap-4">
            {openLoans.map((loan) => {
              const reader = users.find((user) => user.id === loan.userId);
              const book = books.find((item) => item.id === loan.bookId);
              const selectId = `return-framing-${loan.id}`;
              const currentFraming = getFramingForLoan(loan);

              return (
                <Card
                  key={loan.id}
                  as="article"
                  className={[
                    'border-l-4 flex flex-col gap-4',
                    loan.status === 'overdue'
                      ? 'border-l-error'
                      : 'border-l-primary',
                  ].join(' ')}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <Badge status={loan.status}>
                          {loan.status === 'overdue' ? 'Atrasado' : 'Em dia'}
                        </Badge>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 bg-neutral px-2.5 py-1 rounded border border-slate-200">
                          <CalendarClock size={14} aria-hidden="true" />
                          <span>
                            Previsto para {formatDatePtBr(loan.dueDate)}
                          </span>
                        </span>
                      </div>

                      <h3 className="text-base sm:text-lg font-bold text-slate-900">
                        {book ? book.title : 'Exemplar do acervo'}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600">
                        {book
                          ? `${book.author} • Tombo ${book.tombo}`
                          : `ID ${loan.bookId}`}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-700">
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <UserIcon size={14} aria-hidden="true" />
                          <span>
                            Leitor(a): {reader ? reader.name : 'Leitor cadastrado'}
                          </span>
                        </span>
                        {reader && (
                          <Badge level={reader.level}>
                            {READER_LEVEL_LABELS[reader.level]} (
                            {reader.totalPoints} pts)
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Seleção de enquadramento e confirmação da devolução */}
                  <div className="pt-3 border-t border-slate-100 flex flex-col md:flex-row md:items-end justify-between gap-3">
                    <div className="w-full md:flex-1">
                      <Select
                        id={selectId}
                        label="Enquadramento da devolução"
                        options={RETURN_FRAMING_OPTIONS}
                        value={currentFraming}
                        onChange={(nextValue) =>
                          handleFramingChange(
                            loan.id,
                            nextValue as ReturnFraming,
                          )
                        }
                      />
                    </div>

                    <div className="w-full md:w-auto shrink-0">
                      <Button
                        type="button"
                        variant="primary"
                        onClick={() => handleConfirm(loan)}
                        className="w-full md:w-auto"
                      >
                        Confirmar devolução
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Histórico recente de devoluções baixadas */}
      {completedLoans.length > 0 && (
        <Card as="section">
          <div className="flex items-center gap-2 mb-3">
            <History size={18} aria-hidden="true" className="text-primary" />
            <h2 className="text-base sm:text-lg font-bold text-primary-dark">
              Devoluções Concluídas ({completedLoans.length})
            </h2>
          </div>

          <ul className="divide-y divide-slate-200">
            {completedLoans.map((loan) => {
              const reader = users.find((user) => user.id === loan.userId);
              const book = books.find((item) => item.id === loan.bookId);
              return (
                <li
                  key={loan.id}
                  className="py-2.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {book ? book.title : 'Exemplar'}
                    </p>
                    <p className="text-xs text-slate-600">
                      Leitor(a): {reader ? reader.name : 'Leitor'}
                      {loan.returnedAt &&
                        ` • Baixa em ${formatDatePtBr(loan.returnedAt)}`}
                    </p>
                  </div>
                  <Badge status="returned">Devolvido</Badge>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </div>
  );
}
