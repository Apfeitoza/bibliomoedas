import { useEffect, useId, useRef } from 'react';
import type React from 'react';
import { X } from 'lucide-react';
import { Button } from './Button';

// Propriedades do Modal: controla visibilidade, título, conteúdo e ações claras de confirmar/cancelar.
export interface ModalProps {
  isOpen: boolean;
  title: string;
  children: React.ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
  isConfirmDisabled?: boolean;
}

/**
 * Janela modal acessível (WCAG 2.1 AA / eMAG) com captura de foco, fechamento via tecla Esc
 * e botões explícitos de confirmar e cancelar.
 */
export function Modal({
  isOpen,
  title,
  children,
  onConfirm,
  onCancel,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  isConfirmDisabled = false,
}: ModalProps) {
  const titleId = useId();
  // Referência ao container do modal para gerenciar o foco via teclado (Focus Trap).
  const dialogRef = useRef<HTMLDivElement>(null);
  // Mantém referência atualizada de onCancel para o listener de teclado sem reexecutar o foco inicial.
  const onCancelRef = useRef(onCancel);

  useEffect(() => {
    onCancelRef.current = onCancel;
  }, [onCancel]);

  // Gerencia foco inicial, ciclo de Tab dentro do modal, tecla Escape e retorno do foco ao fechar.
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const dialogElement = dialogRef.current;
    const focusableSelector =
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

    if (dialogElement) {
      const focusableElements =
        dialogElement.querySelectorAll<HTMLElement>(focusableSelector);
      if (focusableElements.length > 0) {
        focusableElements[0].focus();
      } else {
        dialogElement.focus();
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCancelRef.current();
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(focusableSelector),
        );
        if (focusable.length === 0) {
          event.preventDefault();
          return;
        }

        const firstElement = focusable[0];
        const lastElement = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === firstElement) {
          event.preventDefault();
          lastElement.focus();
        } else if (!event.shiftKey && document.activeElement === lastElement) {
          event.preventDefault();
          firstElement.focus();
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60"
      onClick={onCancel}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-md bg-white border border-slate-200 rounded-lg shadow-xl p-5 sm:p-6 flex flex-col gap-4"
      >
        {/* Cabeçalho do modal */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
          <h2
            id={titleId}
            className="text-lg font-bold text-primary-dark leading-snug"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Fechar janela"
            className="min-w-[44px] min-h-[44px] -mt-2 -mr-2 inline-flex items-center justify-center rounded-md text-slate-500 hover:text-accent hover:bg-accent-light transition-colors"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        {/* Conteúdo descritivo do modal */}
        <div className="text-sm sm:text-base text-slate-700 leading-relaxed">
          {children}
        </div>

        {/* Rodapé Mobile-First com ações claras de Cancelar e Confirmar */}
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2 border-t border-slate-100">
          <Button type="button" variant="secondary" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={onConfirm}
            disabled={isConfirmDisabled}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
