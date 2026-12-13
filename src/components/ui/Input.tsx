import { useId } from 'react';
import type React from 'react';

// Propriedades do Input: exige label explícito para acessibilidade (eMAG / WCAG 2.1 AA)
// e suporta mensagem de erro e texto auxiliar opcional.
export interface InputProps extends React.ComponentPropsWithRef<'input'> {
  label: string;
  error?: string;
  helperText?: string;
}

/**
 * Campo de entrada de texto acessível com <label> explícito, indicação de obrigatoriedade e estado de erro.
 */
export function Input({
  label,
  id,
  error,
  helperText,
  required,
  disabled,
  className = '',
  ...props
}: InputProps) {
  // Gera um ID único caso nenhum id seja informado via props, garantindo o vínculo label -> input.
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const helperId = `${inputId}-helper`;
  const errorId = `${inputId}-error`;

  // Monta a lista de IDs descritores para leitores de tela.
  const describedBy = [
    helperText ? helperId : '',
    error ? errorId : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label
        htmlFor={inputId}
        className="text-sm font-semibold text-slate-900 flex items-center flex-wrap gap-1"
      >
        <span>{label}</span>
        {required && (
          <span className="text-red-700 text-xs font-semibold">
            * (obrigatório)
          </span>
        )}
      </label>

      <input
        id={inputId}
        required={required}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy || undefined}
        className={[
          'w-full min-h-[44px] rounded-md border px-3 py-2 text-sm sm:text-base text-slate-900 bg-white placeholder:text-slate-400 transition-colors',
          'focus:outline-none focus:ring-2',
          error
            ? 'border-error focus:border-error focus:ring-error/30'
            : 'border-slate-300 hover:border-accent focus:border-primary focus:ring-primary/30',
          disabled ? 'bg-slate-100 text-slate-500 cursor-not-allowed opacity-75' : '',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...props}
      />

      {helperText && !error && (
        <p id={helperId} className="text-xs text-slate-600">
          {helperText}
        </p>
      )}

      {error && (
        <p
          id={errorId}
          role="alert"
          className="text-xs font-semibold text-red-700"
        >
          {error}
        </p>
      )}
    </div>
  );
}
