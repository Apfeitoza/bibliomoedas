import type React from 'react';

// Define as propriedades aceitas pelo componente base Card.
// Permite escolher a tag semântica HTML ('div', 'section' ou 'article') mantendo a estilização neutra.
export interface CardProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
  as?: 'div' | 'section' | 'article';
}

/**
 * Superfície base neutra reutilizável do Design System (fundo branco, borda suave e cantos arredondados).
 */
export function Card({
  children,
  as: Component = 'div',
  className = '',
  ...props
}: CardProps) {
  return (
    <Component
      className={`bg-white border border-slate-200 rounded-lg shadow-sm p-4 sm:p-5 ${className}`.trim()}
      {...props}
    >
      {children}
    </Component>
  );
}
