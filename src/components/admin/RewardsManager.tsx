import { useState } from 'react';
import type React from 'react';
import {
  CheckCircle2,
  Gift,
  Minus,
  PackageCheck,
  Plus,
  PlusCircle,
  Ticket,
} from 'lucide-react';
import type { Reward, RewardReservation, User } from '../../types/library';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ImagePicker } from '../ui/ImagePicker';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';

// Dados necessários para cadastrar um novo brinde na vitrine.
export interface NewRewardPayload {
  title: string;
  description: string;
  pointsCost: number;
  stock: number;
  imageUrl: string;
}

// Propriedades da aba Reservas e Brindes do Painel da Biblioteca.
export interface RewardsManagerProps {
  rewards: Reward[];
  reservations: RewardReservation[];
  users: User[];
  onConfirmPickup: (reservationId: string) => void;
  onUpdateStock: (rewardId: string, delta: number) => void;
  onCreateReward: (payload: NewRewardPayload) => void;
}

function formatDatePtBr(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

/**
 * Aba 3 do Admin: Baixa Presencial de Reservas de Brindes, Controle de Estoque
 * e Cadastro Compacto de Novos Brindes.
 */
export function RewardsManager({
  rewards,
  reservations,
  users,
  onConfirmPickup,
  onUpdateStock,
  onCreateReward,
}: RewardsManagerProps) {
  // Estados do formulário compacto de novo brinde.
  const [title, setTitle] = useState<string>('');
  const [pointsCost, setPointsCost] = useState<string>('');
  const [stock, setStock] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [imageUrl, setImageUrl] = useState<string>('');
  const [attemptedSubmit, setAttemptedSubmit] = useState<boolean>(false);

  // Feedback anunciado via aria-live após baixas, ajustes de estoque ou novos cadastros.
  const [feedbackMessage, setFeedbackMessage] = useState<string>('');

  // Ordena reservas exibindo primeiro as que aguardam retirada presencial.
  const sortedReservations = [...reservations].sort((first, second) => {
    if (first.status === second.status) {
      return (
        new Date(second.createdAt).getTime() -
        new Date(first.createdAt).getTime()
      );
    }
    return first.status === 'pending' ? -1 : 1;
  });

  const parsedCost = Number(pointsCost);
  const parsedStock = Number(stock);
  const isCostValid =
    pointsCost.trim() !== '' && Number.isInteger(parsedCost) && parsedCost > 0;
  const isStockValid =
    stock.trim() !== '' && Number.isInteger(parsedStock) && parsedStock >= 0;

  function handleConfirmReservationPickup(reservation: RewardReservation) {
    const reader = users.find((user) => user.id === reservation.userId);
    onConfirmPickup(reservation.id);
    setFeedbackMessage(
      `Retirada do código ${reservation.pickupCode} ("${reservation.rewardTitle}") confirmada para ${reader ? reader.name : 'o leitor'}.`,
    );
  }

  function handleCreateNewReward(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAttemptedSubmit(true);

    if (
      !title.trim() ||
      !description.trim() ||
      !isCostValid ||
      !isStockValid
    ) {
      return;
    }

    const cleanTitle = title.trim();
    onCreateReward({
      title: cleanTitle,
      description: description.trim(),
      pointsCost: parsedCost,
      stock: parsedStock,
      imageUrl: imageUrl.trim(),
    });

    setFeedbackMessage(
      `Novo brinde "${cleanTitle}" cadastrado na vitrine com sucesso!`,
    );
    setAttemptedSubmit(false);
    setTitle('');
    setPointsCost('');
    setStock('');
    setDescription('');
    setImageUrl('');
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-primary-dark">
          Reservas e Gestão de Brindes
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Confira códigos de retirada presencial no balcão, ajuste o estoque e
          cadastre novos brindes na vitrine dos leitores.
        </p>
      </div>

      {/* Feedback acessível */}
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

      {/* 1. Baixa de Reservas de Brindes */}
      <Card as="section">
        <div className="flex items-center gap-2 mb-3">
          <PackageCheck size={20} aria-hidden="true" className="text-primary" />
          <h2 className="text-lg font-bold text-primary-dark">
            1. Reservas de Leitores ({reservations.length})
          </h2>
        </div>

        {sortedReservations.length === 0 ? (
          <p className="text-sm text-slate-600 py-3">
            Nenhuma reserva de brinde registrada até o momento.
          </p>
        ) : (
          <ul className="divide-y divide-slate-200">
            {sortedReservations.map((reservation) => {
              const reader = users.find(
                (user) => user.id === reservation.userId,
              );
              const isPending = reservation.status === 'pending';

              return (
                <li
                  key={reservation.id}
                  className="py-3.5 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-3"
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs sm:text-sm font-extrabold bg-neutral border border-slate-300 text-primary-dark px-2.5 py-1 rounded">
                        <Ticket size={14} aria-hidden="true" />
                        <span>{reservation.pickupCode}</span>
                      </span>
                      <Badge status={isPending ? 'reserved' : 'available'}>
                        {isPending ? 'Aguardando retirada' : 'Retirado'}
                      </Badge>
                    </div>

                    <p className="text-sm font-bold text-slate-900 mt-0.5">
                      {reservation.rewardTitle}
                    </p>
                    <p className="text-xs text-slate-600">
                      Leitor(a): {reader ? reader.name : 'Leitor'} • Custo: B${' '}
                      {reservation.pointsCost} • Reservado em{' '}
                      {formatDatePtBr(reservation.createdAt)}
                    </p>
                  </div>

                  {isPending && (
                    <div className="w-full md:w-auto shrink-0">
                      <Button
                        type="button"
                        variant="primary"
                        onClick={() =>
                          handleConfirmReservationPickup(reservation)
                        }
                        className="w-full md:w-auto"
                      >
                        Confirmar retirada
                      </Button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      {/* 2. Controle de Estoque dos Brindes Atuais */}
      <Card as="section">
        <div className="flex items-center gap-2 mb-3">
          <Gift size={20} aria-hidden="true" className="text-primary" />
          <h2 className="text-lg font-bold text-primary-dark">
            2. Controle de Estoque da Vitrine
          </h2>
        </div>

        <ul className="divide-y divide-slate-200">
          {rewards.map((reward) => (
            <li
              key={reward.id}
              className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900">
                  {reward.title}{' '}
                  <span className="text-xs font-extrabold text-primary-dark">
                    (B$ {reward.pointsCost})
                  </span>
                </p>
                <p className="text-xs text-slate-600 truncate">
                  {reward.description}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onUpdateStock(reward.id, -1)}
                  disabled={reward.stock <= 0}
                  aria-label={`Diminuir uma unidade do estoque de ${reward.title}`}
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-md border border-slate-300 bg-white text-slate-800 hover:border-accent hover:text-accent disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <Minus size={16} aria-hidden="true" />
                </button>

                <span
                  aria-live="polite"
                  className="min-w-[84px] text-center text-xs sm:text-sm font-bold text-slate-900 bg-neutral px-2.5 py-2 rounded border border-slate-200"
                >
                  {reward.stock} un.
                </span>

                <button
                  type="button"
                  onClick={() => onUpdateStock(reward.id, 1)}
                  aria-label={`Adicionar uma unidade ao estoque de ${reward.title}`}
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-md border border-slate-300 bg-white text-slate-800 hover:border-accent hover:text-accent transition-colors"
                >
                  <Plus size={16} aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      {/* 3. Formulário Compacto para Cadastrar Novo Brinde */}
      <Card as="section">
        <div className="flex items-center gap-2 mb-3">
          <PlusCircle size={20} aria-hidden="true" className="text-primary" />
          <h2 className="text-lg font-bold text-primary-dark">
            3. Cadastrar Novo Brinde na Vitrine
          </h2>
        </div>

        <form
          onSubmit={handleCreateNewReward}
          noValidate
          className="flex flex-col gap-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-6">
              <Input
                label="Nome do brinde"
                placeholder="Ex.: Luminária de Leitura Portátil"
                required
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                error={
                  attemptedSubmit && !title.trim()
                    ? 'Informe o nome do brinde.'
                    : undefined
                }
              />
            </div>

            <div className="md:col-span-3">
              <Input
                label="Custo em B$"
                type="number"
                min={1}
                step={1}
                placeholder="Ex.: 40"
                required
                value={pointsCost}
                onChange={(event) => setPointsCost(event.target.value)}
                error={
                  attemptedSubmit && !isCostValid
                    ? 'Informe um custo inteiro maior que zero.'
                    : undefined
                }
              />
            </div>

            <div className="md:col-span-3">
              <Input
                label="Estoque inicial"
                type="number"
                min={0}
                step={1}
                placeholder="Ex.: 10"
                required
                value={stock}
                onChange={(event) => setStock(event.target.value)}
                error={
                  attemptedSubmit && !isStockValid
                    ? 'Informe uma quantidade válida (0 ou mais).'
                    : undefined
                }
              />
            </div>
          </div>

          <Textarea
            label="Descrição curta do brinde"
            rows={2}
            placeholder="Ex.: Luminária com clipe flexível para leitura noturna confortável."
            required
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            error={
              attemptedSubmit && !description.trim()
                ? 'Descreva o brinde para os leitores.'
                : undefined
            }
          />

          <ImagePicker
            label="Foto do brinde"
            aspectRatio="4/3"
            value={imageUrl}
            onChange={setImageUrl}
            previewAlt={
              title
                ? `Pré-visualização do brinde ${title}`
                : 'Pré-visualização do brinde'
            }
          />

          <div className="flex flex-col md:flex-row md:justify-end">
            <Button
              type="submit"
              variant="primary"
              className="w-full md:w-auto"
            >
              Adicionar brinde à vitrine
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
