import type React from 'react';
import {
  BookCheck,
  Gift,
  HeartHandshake,
  Library,
  ShieldCheck,
} from 'lucide-react';
import type { AdminTabId, AppViewMode } from '../../types/library';
import { ProfileSwitcher } from './ProfileSwitcher';

// Propriedades do layout principal do Painel da Biblioteca (Administrador / Bibliotecário).
export interface AdminLayoutProps {
  activeTab: AdminTabId;
  onTabChange: (tab: AdminTabId) => void;
  viewMode: AppViewMode;
  onViewModeChange: (mode: AppViewMode) => void;
  pendingDonationsCount: number;
  activeLoansCount: number;
  pendingReservationsCount: number;
  children: React.ReactNode;
}

interface AdminNavigationItem {
  id: AdminTabId;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{
    size?: number;
    className?: string;
    'aria-hidden'?: boolean | 'true' | 'false';
  }>;
  badgeCount?: number;
}

/**
 * Layout Mobile-First e acessível (WCAG 2.1 AA / eMAG) do Painel da Biblioteca com 4 abas operacionais.
 */
export function AdminLayout({
  activeTab,
  onTabChange,
  viewMode,
  onViewModeChange,
  pendingDonationsCount,
  activeLoansCount,
  pendingReservationsCount,
  children,
}: AdminLayoutProps) {
  const navigationItems: AdminNavigationItem[] = [
    {
      id: 'donations',
      label: 'Fila de Doações',
      shortLabel: 'Doações',
      icon: HeartHandshake,
      badgeCount: pendingDonationsCount,
    },
    {
      id: 'returns',
      label: 'Devoluções e Pontos',
      shortLabel: 'Devoluções',
      icon: BookCheck,
      badgeCount: activeLoansCount,
    },
    {
      id: 'rewards',
      label: 'Reservas e Brindes',
      shortLabel: 'Brindes',
      icon: Gift,
      badgeCount: pendingReservationsCount,
    },
    {
      id: 'catalog',
      label: 'Acervo de Livros',
      shortLabel: 'Acervo',
      icon: Library,
    },
  ];

  return (
    <div className="min-h-screen bg-neutral text-slate-900 flex flex-col">
      {/* Link de salto rápido para teclado e leitores de tela (eMAG) */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:text-primary-dark focus:px-4 focus:py-2 focus:rounded-md focus:font-bold focus:shadow-md"
      >
        Pular para o conteúdo principal
      </a>

      {/* Cabeçalho Institucional do Painel da Biblioteca */}
      <header className="bg-primary-dark text-white shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center shrink-0">
              <ShieldCheck size={22} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-base sm:text-lg font-bold leading-tight truncate">
                Painel da Biblioteca
              </p>
              <p className="text-xs text-blue-100 truncate">
                Gestão Bibliomoedas • Atendimento &ldquo;Nina Silva&rdquo;
              </p>
            </div>
          </div>

          <div className="flex justify-center md:justify-end">
            <ProfileSwitcher
              viewMode={viewMode}
              onViewModeChange={onViewModeChange}
            />
          </div>
        </div>

        {/* Barra de Navegação: fixa no rodapé abaixo de 768px e no cabeçalho em md+ */}
        <nav
          aria-label="Navegação do painel da biblioteca"
          className="fixed bottom-0 inset-x-0 z-40 md:static md:z-auto bg-white text-slate-700 border-t md:border-t-0 md:border-b border-slate-200 shadow-[0_-4px_12px_rgba(15,23,42,0.08)] md:shadow-none pb-[env(safe-area-inset-bottom)] md:pb-0"
        >
          <div className="max-w-5xl mx-auto px-2 sm:px-6">
            <ul className="grid grid-cols-4 md:flex md:gap-2 py-1">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <li key={item.id} className="flex">
                    <button
                      type="button"
                      onClick={() => onTabChange(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={[
                        'w-full md:w-auto min-h-[48px] px-1.5 md:px-4 py-1.5 rounded-md flex flex-col md:flex-row items-center justify-center gap-1 md:gap-2 text-[11px] md:text-sm font-semibold transition-colors',
                        isActive
                          ? 'bg-primary text-white'
                          : 'text-slate-700 hover:text-accent hover:bg-accent-light',
                      ].join(' ')}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Icon size={18} aria-hidden="true" />
                        {typeof item.badgeCount === 'number' &&
                          item.badgeCount > 0 && (
                            <span
                              className={[
                                'px-1.5 py-0.5 text-[10px] font-extrabold rounded-full leading-none',
                                isActive
                                  ? 'bg-white text-primary-dark'
                                  : 'bg-primary/15 text-primary-dark',
                              ].join(' ')}
                            >
                              {item.badgeCount}
                            </span>
                          )}
                      </span>
                      <span className="md:hidden leading-none">
                        {item.shortLabel}
                      </span>
                      <span className="hidden md:inline">{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>
      </header>

      {/* Conteúdo Principal */}
      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-8 focus:outline-none"
      >
        {children}
      </main>

      {/* Rodapé Institucional */}
      <footer className="bg-white border-t border-slate-200 py-4 px-4 mb-16 md:mb-0 text-center text-xs text-slate-600">
        Programa Bibliomoedas (B$) • Biblioteca Pública Municipal de Assis
        &ldquo;Nina Silva&rdquo; — Painel da Biblioteca
      </footer>
    </div>
  );
}
