import { Shield, UserCheck } from 'lucide-react';
import type { AppViewMode } from '../../types/library';

// Propriedades do seletor discreto de alternância entre perfil Leitor e Biblioteca.
export interface ProfileSwitcherProps {
  viewMode: AppViewMode;
  onViewModeChange: (mode: AppViewMode) => void;
}

/**
 * Seletor acessível (WCAG 2.1 AA / eMAG) no cabeçalho para alternar entre
 * "Visão do Leitor" e "Painel da Biblioteca" sem exigir autenticação externa.
 */
export function ProfileSwitcher({
  viewMode,
  onViewModeChange,
}: ProfileSwitcherProps) {
  return (
    <div
      role="group"
      aria-label="Alternar perfil de acesso"
      className="inline-flex items-center bg-slate-900/35 p-1 rounded-lg border border-white/20"
    >
      <button
        type="button"
        onClick={() => onViewModeChange('reader')}
        aria-pressed={viewMode === 'reader'}
        className={[
          'min-h-[44px] px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition-colors',
          viewMode === 'reader'
            ? 'bg-white text-primary-dark shadow-sm'
            : 'text-blue-100 hover:text-white hover:bg-white/10',
        ].join(' ')}
      >
        <UserCheck size={15} aria-hidden="true" />
        <span>Visão do Leitor</span>
      </button>

      <button
        type="button"
        onClick={() => onViewModeChange('admin')}
        aria-pressed={viewMode === 'admin'}
        className={[
          'min-h-[44px] px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition-colors',
          viewMode === 'admin'
            ? 'bg-white text-primary-dark shadow-sm'
            : 'text-blue-100 hover:text-white hover:bg-white/10',
        ].join(' ')}
      >
        <Shield size={15} aria-hidden="true" />
        <span>Painel da Biblioteca</span>
      </button>
    </div>
  );
}
