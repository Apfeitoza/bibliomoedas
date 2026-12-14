import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  HeartHandshake,
  ImageOff,
  User as UserIcon,
  XCircle,
} from 'lucide-react';
import type { DonationIntent, User } from '../../types/library';
import { READER_LEVEL_LABELS } from '../../utils/points';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { Select, type SelectOption } from '../ui/Select';

// Valores oficiais permitidos para crédito em doações aprovadas pela equipe.
export type DonationPointsOption = 10 | 20;

const DONATION_POINTS_OPTIONS: SelectOption[] = [
  { value: '10', label: '+B$ 10 — Bom estado (crédito padrão)' },
  { value: '20', label: '+B$ 20 — Excelente estado / alta demanda' },
];

// Propriedades da aba Fila de Doações do Painel da Biblioteca.
export interface DonationQueueProps {
  donationIntents: DonationIntent[];
  users: User[];
  onApproveDonation: (intentId: string, points: DonationPointsOption) => void;
  onRejectDonation: (intentId: string, reason: string) => void;
}

function formatDatePtBr(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

/**
 * Aba 1 do Admin: Fila de Triagem e Validação de Doações.
 * Permite conferir foto e estado físico, aprovar (+B$ 10 ou +B$ 20) ou rejeitar com motivo.
 */
export function DonationQueue({
  donationIntents,
  users,
  onApproveDonation,
  onRejectDonation,
}: DonationQueueProps) {
  // Armazena a pontuação selecionada (+10 ou +20) para cada intenção pendente.
  const [selectedPointsById, setSelectedPointsById] = useState<
    Record<string, DonationPointsOption>
  >({});

  // Estados para o modal de rejeição com motivo obrigatório.
  const [rejectingIntent, setRejectingIntent] = useState<DonationIntent | null>(
    null,
  );
  const [rejectionReason, setRejectionReason] = useState<string>('');
  const [rejectionError, setRejectionError] = useState<string>('');

  // Mensagem de feedback acessível anunciada após aprovar ou rejeitar.
  const [feedbackMessage, setFeedbackMessage] = useState<string>('');
  // Armazena URLs de fotos que falharam no carregamento para acionar o fallback visual.
  const [failedPhotoById, setFailedPhotoById] = useState<
    Record<string, string>
  >({});

  const pendingIntents = donationIntents.filter(
    (intent) => intent.status === 'pending',
  );
  const processedIntents = donationIntents.filter(
    (intent) => intent.status !== 'pending',
  );

  function getSelectedPoints(intentId: string): DonationPointsOption {
    return selectedPointsById[intentId] ?? 10;
  }

  function handleSelectPoints(intentId: string, points: DonationPointsOption) {
    setSelectedPointsById((previous) => ({
      ...previous,
      [intentId]: points,
    }));
  }

  function handleApprove(intent: DonationIntent) {
    const points = getSelectedPoints(intent.id);
    const donor = users.find((user) => user.id === intent.userId);
    onApproveDonation(intent.id, points);
    setFeedbackMessage(
      `Doação de "${intent.title}" aprovada! +B$ ${points} creditados para ${donor ? donor.name : 'o leitor'}.`,
    );
  }

  function handleOpenRejectModal(intent: DonationIntent) {
    setRejectingIntent(intent);
    setRejectionReason('');
    setRejectionError('');
  }

  function handleConfirmReject() {
    if (!rejectingIntent) {
      return;
    }
    if (!rejectionReason.trim()) {
      setRejectionError('Informe o motivo da recusa para orientar o leitor.');
      return;
    }
    onRejectDonation(rejectingIntent.id, rejectionReason.trim());
    setFeedbackMessage(
      `Intenção de doação de "${rejectingIntent.title}" marcada como não aceita.`,
    );
    setRejectingIntent(null);
    setRejectionReason('');
    setRejectionError('');
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-primary-dark">
          Fila de Validação de Doações
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Avalie as condições físicas dos livros enviados pelos leitores para
          aprovar o crédito de Bibliomoedas ou registrar o motivo de recusa.
        </p>
      </div>

      {/* Feedback acessível de ações realizadas */}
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

      {/* Seção 1: Intenções Pendentes */}
      <section aria-label="Doações pendentes de triagem" className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-primary-dark flex items-center gap-2">
            <Clock size={20} aria-hidden="true" className="text-primary" />
            <span>Pendentes de Triagem ({pendingIntents.length})</span>
          </h2>
        </div>

        {pendingIntents.length === 0 ? (
          <Card className="text-sm text-slate-600 py-6 text-center">
            Não há intenções de doação aguardando triagem no momento.
          </Card>
        ) : (
          <div className="flex flex-col gap-4">
            {pendingIntents.map((intent) => {
              const donor = users.find((user) => user.id === intent.userId);
              const pointsSelectId = `donation-points-${intent.id}`;
              const currentPoints = getSelectedPoints(intent.id);
              const hasValidPhoto =
                Boolean(intent.photoUrl && intent.photoUrl.trim()) &&
                failedPhotoById[intent.id] !== intent.photoUrl;

              return (
                <Card
                  key={intent.id}
                  as="article"
                  className="border-l-4 border-l-gold flex flex-col gap-4"
                >
                  <div className="flex flex-col sm:flex-row items-start gap-4">
                    {/* Preview da foto anexada em proporção 2/3 ou fallback visual acessível */}
                    {hasValidPhoto ? (
                      <div className="w-28 sm:w-32 aspect-[2/3] shrink-0 overflow-hidden rounded-md border border-slate-300 bg-neutral">
                        <img
                          src={intent.photoUrl}
                          alt={`Foto anexada do exemplar ${intent.title}`}
                          loading="lazy"
                          onError={() =>
                            setFailedPhotoById((previous) => ({
                              ...previous,
                              [intent.id]: intent.photoUrl,
                            }))
                          }
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div
                        role="img"
                        aria-label={`Sem foto anexada para o livro ${intent.title}`}
                        className="w-28 sm:w-32 aspect-[2/3] rounded-md border border-dashed border-slate-300 bg-neutral flex flex-col items-center justify-center p-3 text-slate-500 shrink-0"
                      >
                        <ImageOff size={24} aria-hidden="true" />
                        <span className="text-[11px] font-medium text-center mt-1.5">
                          Sem foto anexada
                        </span>
                      </div>
                    )}

                    {/* Informações do livro e do leitor */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                          <Badge status="reserved">Aguardando triagem</Badge>
                          <span className="text-xs text-slate-500">
                            Enviada em {formatDatePtBr(intent.createdAt)}
                          </span>
                        </div>

                        <h3 className="text-base sm:text-lg font-bold text-slate-900">
                          {intent.title}
                        </h3>
                        <p className="text-sm text-slate-700">{intent.author}</p>

                        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-700">
                          <span className="inline-flex items-center gap-1 font-semibold">
                            <UserIcon size={14} aria-hidden="true" />
                            <span>
                              Leitor(a): {donor ? donor.name : 'Leitor cadastrado'}
                            </span>
                          </span>
                          {donor && (
                            <Badge level={donor.level}>
                              {READER_LEVEL_LABELS[donor.level]} (
                              {donor.totalPoints} pts)
                            </Badge>
                          )}
                        </div>

                        <div className="mt-2.5 bg-neutral rounded-md p-2.5 border border-slate-200 text-xs sm:text-sm text-slate-700">
                          <span className="font-semibold text-slate-900">
                            Condições declaradas:{' '}
                          </span>
                          {intent.conditionNotes}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Barra de decisão: seleção de pontos e botões Aprovar / Rejeitar */}
                  <div className="pt-3 border-t border-slate-100 flex flex-col md:flex-row md:items-end justify-between gap-3">
                    <div className="w-full md:max-w-xs">
                      <Select
                        id={pointsSelectId}
                        label="Crédito de Bibliomoedas ao aprovar"
                        options={DONATION_POINTS_OPTIONS}
                        value={String(currentPoints)}
                        onChange={(nextValue) =>
                          handleSelectPoints(
                            intent.id,
                            Number(nextValue) as DonationPointsOption,
                          )
                        }
                      />
                    </div>

                    <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5 w-full md:w-auto">
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => handleOpenRejectModal(intent)}
                        className="w-full md:w-auto"
                      >
                        <span className="inline-flex items-center justify-center gap-1.5 text-sm">
                          <XCircle size={16} aria-hidden="true" />
                          <span>Rejeitar</span>
                        </span>
                      </Button>

                      <Button
                        type="button"
                        variant="primary"
                        onClick={() => handleApprove(intent)}
                        className="w-full md:w-auto"
                      >
                        <span className="inline-flex items-center justify-center gap-1.5 text-sm">
                          <HeartHandshake size={16} aria-hidden="true" />
                          <span>Aprovar (+B$ {currentPoints})</span>
                        </span>
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Seção 2: Histórico de Doações Avaliadas */}
      {processedIntents.length > 0 && (
        <Card as="section">
          <h2 className="text-base sm:text-lg font-bold text-primary-dark mb-3">
            Histórico de Triagens Concluídas
          </h2>
          <ul className="divide-y divide-slate-200">
            {processedIntents.map((intent) => {
              const donor = users.find((user) => user.id === intent.userId);
              const isApproved = intent.status === 'approved';
              return (
                <li
                  key={intent.id}
                  className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {intent.title}{' '}
                      <span className="font-normal text-slate-600">
                        — {intent.author}
                      </span>
                    </p>
                    <p className="text-xs text-slate-600">
                      Leitor(a): {donor ? donor.name : 'Leitor'}
                      {isApproved &&
                        typeof intent.awardedPoints === 'number' &&
                        ` • Crédito: +B$ ${intent.awardedPoints}`}
                      {!isApproved &&
                        intent.rejectionReason &&
                        ` • Motivo: ${intent.rejectionReason}`}
                    </p>
                  </div>
                  <div className="shrink-0">
                    <Badge status={isApproved ? 'available' : 'overdue'}>
                      {isApproved ? 'Aprovada' : 'Rejeitada'}
                    </Badge>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      {/* Modal acessível para informar o motivo da rejeição */}
      <Modal
        isOpen={Boolean(rejectingIntent)}
        title="Rejeitar intenção de doação"
        confirmLabel="Confirmar recusa"
        cancelLabel="Cancelar"
        onConfirm={handleConfirmReject}
        onCancel={() => {
          setRejectingIntent(null);
          setRejectionError('');
        }}
      >
        {rejectingIntent && (
          <div className="flex flex-col gap-3">
            <p className="text-sm text-slate-700">
              Informe o motivo da não aceitação do exemplar{' '}
              <strong>{rejectingIntent.title}</strong>. Nenhum ponto será
              creditado.
            </p>
            <Input
              label="Motivo da recusa"
              placeholder="Ex.: Exemplar com sinais de umidade na lombada."
              required
              value={rejectionReason}
              onChange={(event) => {
                setRejectionReason(event.target.value);
                if (rejectionError) {
                  setRejectionError('');
                }
              }}
              error={rejectionError || undefined}
            />
          </div>
        )}
      </Modal>
    </div>
  );
}
