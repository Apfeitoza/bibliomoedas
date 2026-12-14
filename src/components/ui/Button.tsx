import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  children: React.ReactNode;
}

/**
 * Botão reutilizável com variantes e acessibilidade.
 * Exemplo de uso:
 * <Button variant="primary">Salvar</Button>
 */
export function Button({
  variant = 'primary',
  disabled,
  className = '',
  children,
  ...props
}: ButtonProps) {
  const base =
    'button rounded-md px-4 py-2 font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none min-w-[44px] min-h-[44px]';
  const variants: Record<ButtonVariant, string> = {
    primary: 'bg-primary text-white hover:bg-accent focus:bg-accent',
    secondary:
      'bg-neutral text-primary border border-primary hover:bg-accent hover:text-white',
    ghost: 'bg-transparent text-primary hover:bg-accent/20',
  };
  const disabledStyle = 'opacity-50 cursor-not-allowed';
  return (
    <button
      className={[
        base,
        variants[variant],
        disabled ? disabledStyle : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}
