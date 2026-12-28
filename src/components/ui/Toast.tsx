import { useEffect, useRef } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

// Variantes visuais e semânticas do Toast acessível.
export type ToastVariant = 'success' | 'error';

// Propriedades do componente Toast de feedback flutuante.
export interface ToastProps {
  message: string;
  variant?: ToastVariant;
  onClose: () => void;
  durationMs?: number;
}

/**
 * Notificação flutuante acessível (WCAG 2.1 AA / eMAG) posicionada acima da barra inferior
 * no mobile e no canto inferior direito no desktop, com fechamento automático em 5s.
 */
export function Toast({
  message,
  variant = 'success',
  onClose,
  durationMs = 5000,
}: ToastProps) {
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Fecha automaticamente após o tempo configurado (padrão: 5000ms).
  useEffect(() => {
    const timerId = window.setTimeout(() => {
      onCloseRef.current();
    }, durationMs);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [durationMs]);

  const isError = variant === 'error';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
      className={[
        'fixed bottom-20 md:bottom-6 inset-x-4 md:inset-x-auto md:right-6 z-50 md:max-w-md rounded-lg border shadow-xl px-4 py-3 flex items-center justify-between gap-3',
        isError
          ? 'bg-red-900 border-red-700 text-white'
          : 'bg-emerald-900 border-emerald-700 text-white',
      ].join(' ')}
    >
      <div className="flex items-start gap-2.5 min-w-0">
        {isError ? (
          <AlertCircle
            size={20}
            aria-hidden="true"
            className="text-red-200 shrink-0 mt-0.5"
          />
        ) : (
          <CheckCircle2
            size={20}
            aria-hidden="true"
            className="text-emerald-200 shrink-0 mt-0.5"
          />
        )}
        <p className="text-xs sm:text-sm font-semibold leading-snug break-words">
          {message}
        </p>
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label="Fechar notificação"
        className="min-w-[44px] min-h-[44px] -my-1.5 -mr-2 inline-flex items-center justify-center rounded-md text-white/90 hover:text-white hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white transition-colors shrink-0"
      >
        <X size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
