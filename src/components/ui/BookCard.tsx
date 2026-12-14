import { useId, useState } from 'react';
import type React from 'react';
import { BookOpen, ChevronDown } from 'lucide-react';
import type { Book } from '../../types/library';
import { Badge } from './Badge';
import { Card } from './Card';

// Propriedades do BookCard: recebe um objeto Book tipado e permite definir se inicia expandido.
export interface BookCardProps {
  book: Book;
  defaultExpanded?: boolean;
}

// Mapa de tradução do status técnico (inglês) para exibição amigável na interface (pt-BR).
const STATUS_LABELS: Record<Book['status'], string> = {
  available: 'Disponível',
  borrowed: 'Emprestado',
  reserved: 'Reservado',
};

/**
 * Card de livro do catálogo com área de sinopse expansível/retrátil.
 * Acessível via mouse, toque (mínimo 44x44px) e teclado (Tab + Enter/Espaço).
 */
export function BookCard({ book, defaultExpanded = false }: BookCardProps) {
  // Controla se a área da sinopse está aberta ou recolhida.
  const [isExpanded, setIsExpanded] = useState<boolean>(defaultExpanded);
  // Armazena URL que falhou ao carregar para manter o layout limpo de fallback.
  const [failedCoverUrl, setFailedCoverUrl] = useState<string | null>(null);

  // Gera ID único para vincular o botão à região da sinopse via aria-controls.
  const synopsisRegionId = useId();

  const hasValidCover =
    Boolean(book.coverUrl && book.coverUrl.trim()) &&
    failedCoverUrl !== book.coverUrl;

  function handleToggle() {
    setIsExpanded((previous) => !previous);
  }

  // Permite expandir clicando na superfície do card sem interferir na seleção de texto ou no botão.
  function handleCardClick(event: React.MouseEvent<HTMLElement>) {
    const target = event.target as HTMLElement;
    if (target.closest('button')) {
      return;
    }
    const selection = window.getSelection();
    if (selection && selection.toString().length > 0) {
      return;
    }
    handleToggle();
  }

  return (
    <Card
      as="article"
      onClick={handleCardClick}
      className="group cursor-pointer transition-colors hover:border-accent/60"
    >
      <div className="flex flex-col gap-3">
        <div className={hasValidCover ? 'flex items-start gap-3.5' : ''}>
          {hasValidCover && (
            <div className="w-20 sm:w-24 aspect-[2/3] shrink-0 overflow-hidden rounded-md border border-slate-200 bg-neutral">
              <img
                src={book.coverUrl}
                alt={`Capa do livro ${book.title}`}
                loading="lazy"
                onError={() => setFailedCoverUrl(book.coverUrl)}
                className="w-full h-full object-cover motion-safe:group-hover:scale-105 transition-transform duration-300"
              />
            </div>
          )}

          <div className="flex-1 min-w-0 flex flex-col gap-3">
            {/* Cabeçalho com categoria, tombo e badge de status */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 bg-neutral px-2.5 py-1 rounded-md border border-slate-200">
                <BookOpen
                  size={14}
                  aria-hidden="true"
                  className="text-primary shrink-0"
                />
                <span>
                  {book.category} • Tombo {book.tombo}
                </span>
              </span>
              <Badge status={book.status}>{STATUS_LABELS[book.status]}</Badge>
            </div>

            {/* Informações essenciais do livro */}
            <div>
              <h3 className="text-base sm:text-lg font-bold text-primary-dark leading-snug">
                {book.title}
              </h3>
              <p className="text-sm text-slate-700 mt-0.5">{book.author}</p>
              <p className="text-xs text-slate-500 mt-1">
                Classificação: {book.classificationCode}
              </p>
            </div>
          </div>
        </div>

        {/* Botão acessível via teclado para expandir/recolher a sinopse */}
        <div className="pt-1 border-t border-slate-100">
          <button
            type="button"
            onClick={handleToggle}
            aria-expanded={isExpanded}
            aria-controls={synopsisRegionId}
            className="w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-md text-sm font-semibold text-primary hover:text-accent hover:bg-accent-light transition-colors"
          >
            <span>{isExpanded ? 'Ocultar sinopse' : 'Ver sinopse'}</span>
            <ChevronDown
              size={18}
              aria-hidden="true"
              className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
            />
          </button>
        </div>

        {/* Região retrátil da sinopse */}
        {isExpanded && (
          <div
            id={synopsisRegionId}
            role="region"
            aria-label={`Sinopse do livro ${book.title}`}
            className="bg-neutral rounded-md p-3 border border-slate-200 text-sm text-slate-700 leading-relaxed"
          >
            <p className="font-semibold text-slate-900 mb-1">Sinopse</p>
            <p>{book.synopsis || 'Sinopse não informada para este exemplar.'}</p>
          </div>
        )}
      </div>
    </Card>
  );
}
