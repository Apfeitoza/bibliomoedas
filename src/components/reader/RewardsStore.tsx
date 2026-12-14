import { useState } from 'react';
import {
  CheckCircle2,
  Coins,
  Gift,
  PackageCheck,
  Ticket,
} from 'lucide-react';
import type { Reward, RewardReservation } from '../../types/library';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Modal } from '../ui/Modal';

// Propriedades da Vitrine de Brindes: exibe saldo, catálogo de brindes, reservas ativas e callback de confirmação.
export interface RewardsStoreProps {
  availablePoints: number;
  totalPoints: number;
  rewards: Reward[];
  reservations: RewardReservation[];
  onConfirmReservation: (reward: Reward) => RewardReservation;
}

/**
 * Tela 3: Vitrine de Brindes com bloqueio automático por saldo/estoque (RN02),
 * confirmação via Modal acessível e geração de código de retirada presencial.
 */
export function RewardsStore({
  availablePoints,
  totalPoints,
  rewards,
  reservations,
  onConfirmReservation,
}: RewardsStoreProps) {
  // Armazena o brinde selecionado para confirmação no Modal.
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);
  // Armazena a última reserva recém-confirmada para exibir destaque imediato do código gerado.
  const [latestReservation, setLatestReservation] =
    useState<RewardReservation | null>(null);
  // Controla fallback ao ícone Gift caso uma URL de imagem de brinde falhe ao carregar.
  const [failedImageById, setFailedImageById] = useState<
    Record<string, string>
  >({});

  function handleConfirmModal() {
    if (!selectedReward) {
      return;
    }
    const createdReservation = onConfirmReservation(selectedReward);
    setLatestReservation(createdReservation);
    setSelectedReward(null);
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-primary-dark">
          Vitrine de Brindes
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Troque seu saldo disponível de Bibliomoedas por incentivos de leitura
          e retire presencialmente no balcão da biblioteca.
        </p>
      </div>

      {/* Resumo de Saldo Disponível vs. Pontos Totais (RN02 - Resgate/Reserva) */}
      <Card
        as="section"
        className="bg-white border-l-4 border-l-primary flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-blue-50 text-primary flex items-center justify-center shrink-0">
            <Coins size={22} aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
              Seu Saldo Disponível para Troca
            </p>
            <p className="text-2xl font-extrabold text-primary-dark">
              B$ {availablePoints}
            </p>
          </div>
        </div>
        <p className="text-xs text-slate-600 bg-neutral px-3 py-2 rounded-md border border-slate-200 max-w-sm">
          Seus <strong>{totalPoints} Pontos Totais</strong> permanecem intactos
          ao reservar brindes, mantendo seu nível e posição no ranking.
        </p>
      </Card>

      {/* Alerta de confirmação com código de retirada recém-gerado */}
      {latestReservation && (
        <div
          role="status"
          aria-live="polite"
          className="bg-emerald-50 border border-emerald-300 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-emerald-950"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2
              size={22}
              aria-hidden="true"
              className="text-emerald-700 shrink-0 mt-0.5"
            />
            <div>
              <p className="font-bold text-sm sm:text-base">
                Reserva confirmada: {latestReservation.rewardTitle}
              </p>
              <p className="text-xs sm:text-sm text-emerald-900 mt-0.5">
                Apresente o código abaixo no balcão da Biblioteca &ldquo;Nina
                Silva&rdquo; para retirar seu brinde:
              </p>
            </div>
          </div>
          <div className="bg-white border-2 border-emerald-600 rounded-md px-4 py-2 text-center shrink-0">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-emerald-800">
              Código de Retirada
            </span>
            <span className="font-mono text-lg font-extrabold text-slate-900">
              {latestReservation.pickupCode}
            </span>
          </div>
        </div>
      )}

      {/* Grade de Brindes */}
      <section aria-label="Lista de brindes disponíveis">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {rewards.map((reward) => {
            const isOutOfStock = reward.stock <= 0;
            const hasInsufficientPoints = availablePoints < reward.pointsCost;
            const isDisabled = isOutOfStock || hasInsufficientPoints;
            const missingPoints = reward.pointsCost - availablePoints;
            const hasValidImage =
              Boolean(reward.imageUrl && reward.imageUrl.trim()) &&
              failedImageById[reward.id] !== reward.imageUrl;

            return (
              <Card
                key={reward.id}
                as="article"
                className="group flex flex-col justify-between gap-4"
              >
                <div className="flex flex-col gap-3">
                  {hasValidImage ? (
                    <>
                      <div className="w-full aspect-[4/3] overflow-hidden rounded-md border border-slate-200 bg-neutral">
                        <img
                          src={reward.imageUrl}
                          alt={`Imagem do brinde ${reward.title}`}
                          loading="lazy"
                          onError={() =>
                            setFailedImageById((previous) => ({
                              ...previous,
                              [reward.id]: reward.imageUrl,
                            }))
                          }
                          className="w-full h-full object-cover motion-safe:group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="flex items-center justify-end">
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-extrabold bg-primary-dark text-white">
                          B$ {reward.pointsCost}
                        </span>
                      </div>
                    </>
                  ) : (
                    /* Cabeçalho padrão com ícone Gift e custo em B$ */
                    <div className="flex items-center justify-between gap-2">
                      <div className="w-10 h-10 rounded-lg bg-neutral border border-slate-200 text-primary flex items-center justify-center">
                        <Gift size={20} aria-hidden="true" />
                      </div>
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-extrabold bg-primary-dark text-white">
                        B$ {reward.pointsCost}
                      </span>
                    </div>
                  )}

                  <div>
                    <h2 className="text-base font-bold text-slate-900 leading-snug">
                      {reward.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                      {reward.description}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-col gap-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600 font-medium">Estoque:</span>
                    {isOutOfStock ? (
                      <Badge status="overdue">Esgotado (0 un.)</Badge>
                    ) : (
                      <Badge status="available">
                        {reward.stock} {reward.stock === 1 ? 'unidade' : 'unidades'}
                      </Badge>
                    )}
                  </div>

                  <Button
                    type="button"
                    variant="primary"
                    disabled={isDisabled}
                    onClick={() => setSelectedReward(reward)}
                  >
                    {isOutOfStock
                      ? 'Indisponível no estoque'
                      : hasInsufficientPoints
                        ? `Faltam B$ ${missingPoints}`
                        : 'Reservar'}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Seção de Reservas Ativas para Retirada Presencial */}
      {reservations.length > 0 && (
        <Card as="section">
          <div className="flex items-center gap-2 mb-3">
            <PackageCheck
              size={20}
              aria-hidden="true"
              className="text-primary"
            />
            <h2 className="text-lg font-bold text-primary-dark">
              Minhas Reservas para Retirada no Balcão
            </h2>
          </div>

          <ul className="divide-y divide-slate-200">
            {reservations.map((reservation) => (
              <li
                key={reservation.id}
                className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <p className="font-bold text-slate-900 text-sm">
                    {reservation.rewardTitle}
                  </p>
                  <p className="text-xs text-slate-600">
                    Debitado: B$ {reservation.pointsCost} •{' '}
                    {reservation.status === 'picked_up'
                      ? 'Retirada confirmada no balcão'
                      : 'Aguardando retirada presencial'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    status={
                      reservation.status === 'picked_up'
                        ? 'available'
                        : 'reserved'
                    }
                  >
                    {reservation.status === 'picked_up'
                      ? 'Retirado'
                      : 'Aguardando retirada'}
                  </Badge>
                  <span className="inline-flex items-center gap-1.5 font-mono text-sm font-bold bg-neutral border border-slate-300 text-primary-dark px-3 py-1.5 rounded-md">
                    <Ticket size={15} aria-hidden="true" />
                    <span>{reservation.pickupCode}</span>
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Modal acessível de confirmação da reserva */}
      <Modal
        isOpen={Boolean(selectedReward)}
        title="Confirmar reserva de brinde"
        confirmLabel="Confirmar reserva"
        cancelLabel="Cancelar"
        onConfirm={handleConfirmModal}
        onCancel={() => setSelectedReward(null)}
      >
        {selectedReward && (
          <div className="flex flex-col gap-3">
            <p>
              Deseja reservar <strong>{selectedReward.title}</strong> por{' '}
              <strong>B$ {selectedReward.pointsCost}</strong>?
            </p>
            <div className="bg-neutral rounded-md p-3 border border-slate-200 text-xs text-slate-700 flex flex-col gap-1">
              <p>
                Saldo atual: <strong>B$ {availablePoints}</strong>
              </p>
              <p>
                Saldo após reserva:{' '}
                <strong>
                  B$ {availablePoints - selectedReward.pointsCost}
                </strong>
              </p>
              <p className="text-slate-500 mt-1">
                Um código de retirada presencial será gerado imediatamente e
                seus Pontos Totais ({totalPoints} pts) não serão reduzidos.
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
