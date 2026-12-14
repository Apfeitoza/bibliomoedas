import { useId, useRef, useState } from 'react';
import type React from 'react';
import {
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  HeartHandshake,
  Trash2,
} from 'lucide-react';
import type { DonationIntent } from '../../types/library';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';

// Dados preenchidos pelo leitor ao registrar uma nova intenção de doação (RN03).
export interface NewDonationPayload {
  title: string;
  author: string;
  conditionNotes: string;
  photoUrl: string;
}

// Propriedades do formulário de Intenção de Doação.
export interface DonationIntentFormProps {
  donationIntents: DonationIntent[];
  onSubmitDonation: (payload: NewDonationPayload) => void;
}

// Lista de critérios obrigatórios de triagem que o leitor precisa marcar antes do envio.
const SCREENING_CRITERIA = [
  {
    id: 'cleanCondition',
    label:
      'O exemplar está limpo, sem mofo, umidade, rasgos ou páginas soltas.',
  },
  {
    id: 'literaryRelevance',
    label:
      'É uma obra literária, biográfica, poética ou infantojuvenil pertinente ao acervo (não é apostila riscada nem livro didático desatualizado).',
  },
  {
    id: 'triageAwareness',
    label:
      'Estou ciente de que as Bibliomoedas (+B$ 10 a +B$ 20) só serão creditadas após avaliação presencial da equipe da biblioteca.',
  },
] as const;

type CriterionKey = (typeof SCREENING_CRITERIA)[number]['id'];

const DONATION_STATUS_LABELS: Record<
  DonationIntent['status'],
  { label: string; badgeStatus: 'reserved' | 'available' | 'overdue' }
> = {
  pending: { label: 'Em triagem', badgeStatus: 'reserved' },
  approved: { label: 'Aprovada', badgeStatus: 'available' },
  rejected: { label: 'Não aceita', badgeStatus: 'overdue' },
};

/**
 * Tela 4: Intenção de Doação de Livros com checklist obrigatório de triagem,
 * campos Input/Textarea, upload de foto com preview imediato e feedback acessível.
 */
export function DonationIntentForm({
  donationIntents,
  onSubmitDonation,
}: DonationIntentFormProps) {
  // Estados do checklist obrigatório de critérios.
  const [checkedCriteria, setCheckedCriteria] = useState<
    Record<CriterionKey, boolean>
  >({
    cleanCondition: false,
    literaryRelevance: false,
    triageAwareness: false,
  });

  // Estados dos campos do formulário e da foto anexada.
  const [title, setTitle] = useState<string>('');
  const [author, setAuthor] = useState<string>('');
  const [conditionNotes, setConditionNotes] = useState<string>('');
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string>('');
  const [photoFileName, setPhotoFileName] = useState<string>('');
  const [photoReadError, setPhotoReadError] = useState<string>('');

  // Controla exibição dos erros de validação e feedback de sucesso.
  const [attemptedSubmit, setAttemptedSubmit] = useState<boolean>(false);
  const [submittedTitle, setSubmittedTitle] = useState<string>('');

  const fileInputId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const allCriteriaChecked = SCREENING_CRITERIA.every(
    (item) => checkedCriteria[item.id],
  );

  function handleToggleCriterion(key: CriterionKey) {
    setCheckedCriteria((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));
  }

  // Lê o arquivo de imagem selecionado e gera preview imediato antes do envio.
  function handlePhotoChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    if (!file.type.startsWith('image/')) {
      setPhotoReadError(
        'Selecione um arquivo de imagem válido (JPG, PNG ou WEBP).',
      );
      setPhotoPreviewUrl('');
      setPhotoFileName('');
      return;
    }

    setPhotoReadError('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoPreviewUrl(reader.result);
        setPhotoFileName(file.name);
      }
    };
    reader.onerror = () => {
      setPhotoReadError('Não foi possível carregar a pré-visualização da foto.');
    };
    reader.readAsDataURL(file);
  }

  function handleRemovePhoto() {
    setPhotoPreviewUrl('');
    setPhotoFileName('');
    setPhotoReadError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAttemptedSubmit(true);
    setSubmittedTitle('');

    const isFormValid =
      allCriteriaChecked &&
      title.trim().length > 0 &&
      author.trim().length > 0 &&
      conditionNotes.trim().length > 0 &&
      photoPreviewUrl.length > 0 &&
      !photoReadError;

    if (!isFormValid) {
      return;
    }

    const cleanTitle = title.trim();
    onSubmitDonation({
      title: cleanTitle,
      author: author.trim(),
      conditionNotes: conditionNotes.trim(),
      photoUrl: photoPreviewUrl,
    });

    // Limpa os campos após envio bem-sucedido e exibe mensagem clara de confirmação.
    setSubmittedTitle(cleanTitle);
    setAttemptedSubmit(false);
    setCheckedCriteria({
      cleanCondition: false,
      literaryRelevance: false,
      triageAwareness: false,
    });
    setTitle('');
    setAuthor('');
    setConditionNotes('');
    handleRemovePhoto();
  }

  const photoValidationError =
    photoReadError ||
    (attemptedSubmit && !photoPreviewUrl
      ? 'Anexe uma foto nítida das condições físicas do livro.'
      : '');

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-primary-dark">
          Intenção de Doação de Livro
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Contribua com o acervo comunitário! Envie os dados e uma foto do
          exemplar para agilizar a triagem da biblioteca.
        </p>
      </div>

      {/* Feedback de sucesso após envio */}
      {submittedTitle && (
        <div
          role="status"
          aria-live="polite"
          className="bg-emerald-50 border border-emerald-300 rounded-lg p-4 flex items-start gap-3 text-emerald-950"
        >
          <CheckCircle2
            size={22}
            aria-hidden="true"
            className="text-emerald-700 shrink-0 mt-0.5"
          />
          <div>
            <p className="font-bold text-sm sm:text-base">
              Intenção de doação enviada com sucesso!
            </p>
            <p className="text-xs sm:text-sm text-emerald-900 mt-0.5">
              O livro <strong>&ldquo;{submittedTitle}&rdquo;</strong> entrou na
              fila de triagem. Entregue o exemplar no balcão da Biblioteca
              &ldquo;Nina Silva&rdquo; para validação e crédito das suas
              Bibliomoedas.
            </p>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-5"
      >
        {/* Etapa A: Checklist obrigatório de critérios de aceite */}
        <Card as="section">
          <fieldset>
            <legend className="text-base sm:text-lg font-bold text-primary-dark flex items-center gap-2 mb-1">
              <ClipboardCheck
                size={20}
                aria-hidden="true"
                className="text-primary"
              />
              <span>1. Checklist Obrigatório de Triagem</span>
            </legend>
            <p className="text-xs sm:text-sm text-slate-600 mb-3">
              Confirme todos os critérios abaixo antes de preencher os dados do
              livro:
            </p>

            <div className="flex flex-col gap-2.5">
              {SCREENING_CRITERIA.map((criterion) => {
                const checkboxId = `criterion-${criterion.id}`;
                const isChecked = checkedCriteria[criterion.id];
                return (
                  <label
                    key={criterion.id}
                    htmlFor={checkboxId}
                    className={[
                      'min-h-[48px] p-3 rounded-md border flex items-start gap-3 cursor-pointer transition-colors',
                      isChecked
                        ? 'bg-blue-50/60 border-primary'
                        : 'bg-neutral border-slate-200 hover:border-accent',
                    ].join(' ')}
                  >
                    <input
                      id={checkboxId}
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => handleToggleCriterion(criterion.id)}
                      className="mt-0.5 w-5 h-5 rounded border-slate-400 text-primary focus:ring-primary shrink-0"
                    />
                    <span className="text-xs sm:text-sm text-slate-800 font-medium leading-relaxed">
                      {criterion.label}
                    </span>
                  </label>
                );
              })}
            </div>

            {attemptedSubmit && !allCriteriaChecked && (
              <p
                role="alert"
                className="text-xs font-semibold text-red-700 mt-2.5"
              >
                Marque todos os itens do checklist de triagem para prosseguir.
              </p>
            )}
          </fieldset>
        </Card>

        {/* Etapa B: Dados do Livro + Upload de Foto com Preview */}
        <Card as="section" className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <HeartHandshake
              size={20}
              aria-hidden="true"
              className="text-primary"
            />
            <h2 className="text-base sm:text-lg font-bold text-primary-dark">
              2. Dados e Foto do Exemplar
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
            <Input
              label="Título do livro"
              placeholder="Ex.: Vidas Secas"
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              error={
                attemptedSubmit && !title.trim()
                  ? 'Informe o título do livro.'
                  : undefined
              }
            />

            <Input
              label="Autor(a)"
              placeholder="Ex.: Graciliano Ramos"
              required
              value={author}
              onChange={(event) => setAuthor(event.target.value)}
              error={
                attemptedSubmit && !author.trim()
                  ? 'Informe o nome do(a) autor(a).'
                  : undefined
              }
            />
          </div>

          <Textarea
            label="Condições físicas do exemplar"
            placeholder="Descreva o estado da capa, lombada e miolo (ex.: capa brochura bem conservada, sem grifos ou manchas)."
            required
            value={conditionNotes}
            onChange={(event) => setConditionNotes(event.target.value)}
            error={
              attemptedSubmit && !conditionNotes.trim()
                ? 'Descreva as condições físicas do livro.'
                : undefined
            }
          />

          {/* Upload de foto com <label> explícito e preview imediato */}
          <div className="flex flex-col gap-2">
            <label
              htmlFor={fileInputId}
              className="text-sm font-semibold text-slate-900 flex items-center flex-wrap gap-1"
            >
              <span>Foto do livro (capa e estado físico)</span>
              <span className="text-red-700 text-xs font-semibold">
                * (obrigatório)
              </span>
            </label>

            <input
              ref={fileInputRef}
              id={fileInputId}
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              aria-invalid={Boolean(photoValidationError)}
              className="block w-full min-h-[44px] text-xs sm:text-sm text-slate-700 file:mr-3 file:min-h-[44px] file:px-4 file:py-2 file:rounded-md file:border-0 file:text-xs sm:file:text-sm file:font-semibold file:bg-primary file:text-white hover:file:bg-accent file:cursor-pointer border border-slate-300 rounded-md bg-neutral p-1.5"
            />

            {photoValidationError && (
              <p role="alert" className="text-xs font-semibold text-red-700">
                {photoValidationError}
              </p>
            )}

            {/* Preview imediato da imagem antes do envio */}
            {photoPreviewUrl && (
              <div className="mt-2 bg-neutral border border-slate-200 rounded-lg p-3 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={photoPreviewUrl}
                    alt="Pré-visualização da foto do livro anexado para doação"
                    className="w-20 h-24 object-cover rounded-md border border-slate-300 bg-white shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <Camera
                        size={14}
                        aria-hidden="true"
                        className="text-primary shrink-0"
                      />
                      <span>Pré-visualização pronta para envio</span>
                    </p>
                    <p className="text-xs text-slate-600 truncate mt-0.5">
                      {photoFileName}
                    </p>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleRemovePhoto}
                  className="w-full md:w-auto"
                >
                  <span className="inline-flex items-center justify-center gap-1.5 text-xs">
                    <Trash2 size={15} aria-hidden="true" />
                    <span>Remover foto</span>
                  </span>
                </Button>
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-slate-100 flex flex-col md:flex-row md:justify-end">
            <Button
              type="submit"
              variant="primary"
              className="w-full md:w-auto"
            >
              Enviar intenção de doação
            </Button>
          </div>
        </Card>
      </form>

      {/* Histórico de Intenções Enviadas pelo Leitor */}
      {donationIntents.length > 0 && (
        <Card as="section">
          <div className="flex items-center gap-2 mb-3">
            <Clock size={18} aria-hidden="true" className="text-primary" />
            <h2 className="text-base sm:text-lg font-bold text-primary-dark">
              Minhas Intenções de Doação Enviadas
            </h2>
          </div>

          <ul className="divide-y divide-slate-200">
            {donationIntents.map((intent) => {
              const statusInfo = DONATION_STATUS_LABELS[intent.status];
              return (
                <li
                  key={intent.id}
                  className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {intent.photoUrl && (
                      <img
                        src={intent.photoUrl}
                        alt={`Foto enviada do livro ${intent.title}`}
                        className="w-12 h-14 object-cover rounded border border-slate-300 shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {intent.title}
                      </p>
                      <p className="text-xs text-slate-600 truncate">
                        {intent.author} • {intent.conditionNotes}
                      </p>
                      {intent.status === 'approved' &&
                        typeof intent.awardedPoints === 'number' && (
                          <p className="text-xs font-semibold text-emerald-800 mt-0.5">
                            Crédito recebido: +B$ {intent.awardedPoints}
                          </p>
                        )}
                      {intent.status === 'rejected' &&
                        intent.rejectionReason && (
                          <p className="text-xs font-semibold text-red-700 mt-0.5">
                            Motivo: {intent.rejectionReason}
                          </p>
                        )}
                    </div>
                  </div>
                  <div className="shrink-0">
                    <Badge status={statusInfo.badgeStatus}>
                      {statusInfo.label}
                    </Badge>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </div>
  );
}
