import { useId } from 'react';
import type React from 'react';

// Propriedades do Textarea: mantém o mesmo contrato acessível do Input para textos multilinha.
export interface TextareaProps extends React.ComponentPropsWithRef<'textarea'> {
  label: string;
  error?: string;
  helperText?: string;
}

/**
 * Área de texto multilinha acessível com <label> explícito, indicação de obrigatório e mensagem de erro.
 */
export function Textarea({
  label,
  id,
  error,
  helperText,
  required,
  disabled,
  rows = 4,
  className = '',
  ...props
}: TextareaProps) {
  // Gera ID único para associar <label>, mensagem auxiliar e alerta de erro ao <textarea>.
  const generatedId = useId();
  const textareaId = id ?? generatedId;
  const helperId = `${textareaId}-helper`;
  const errorId = `${textareaId}-error`;

  const describedBy = [
    helperText ? helperId : '',
    error ? errorId : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label
        htmlFor={textareaId}
        className="text-sm font-semibold text-slate-900 flex items-center flex-wrap gap-1"
      >
        <span>{label}</span>
        {required && (
          <span className="text-red-700 text-xs font-semibold">
            * (obrigatório)
          </span>
        )}
      </label>

      <textarea
        id={textareaId}
        rows={rows}
        required={required}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy || undefined}
        className={[
          'w-full min-h-[104px] rounded-md border px-3 py-2 text-sm sm:text-base text-slate-900 bg-white placeholder:text-slate-400 transition-colors',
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
