import type React from 'react';
import {
  BookOpen,
  Coins,
  Gift,
  HeartHandshake,
  HelpCircle,
  LayoutDashboard,
  Users,
} from 'lucide-react';
import type { AppViewMode, ReaderTabId, User } from '../../types/library';
import { Select, type SelectOption } from '../ui/Select';
import { ProfileSwitcher } from './ProfileSwitcher';

// Propriedades do layout principal da Visão do Leitor.
export interface ReaderLayoutProps {
  activeTab: ReaderTabId;
  onTabChange: (tab: ReaderTabId) => void;
  viewMode: AppViewMode;
  onViewModeChange: (mode: AppViewMode) => void;
  readerName: string;
  availablePoints: number;
  readers: User[];
  selectedReaderId: string;
  onSelectReader: (readerId: string) => void;
  children: React.ReactNode;
}

// Configuração das 5 abas de navegação Mobile-First do perfil Leitor.
interface NavigationItem {
  id: ReaderTabId;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ size?: number; className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;
}

const NAVIGATION_ITEMS: NavigationItem[] = [
  {
    id: 'dashboard',
    label: 'Painel do Leitor',
    shortLabel: 'Painel',
    icon: LayoutDashboard,
  },
  {
    id: 'catalog',
    label: 'Catálogo de Livros',
    shortLabel: 'Catálogo',
    icon: BookOpen,
  },
  {
    id: 'rewards',
    label: 'Vitrine de Brindes',
    shortLabel: 'Brindes',
    icon: Gift,
  },
  {
    id: 'donations',
    label: 'Doar Livro',
    shortLabel: 'Doação',
    icon: HeartHandshake,
  },
  {
    id: 'how-it-works',
    label: 'Como Funciona',
    shortLabel: 'Regras',
    icon: HelpCircle,
  },
];

/**
 * Cabeçalho institucional e navegação por abas acessível (WCAG 2.1 AA / eMAG) da Visão do Leitor.
 */
export function ReaderLayout({
  activeTab,
  onTabChange,
  viewMode,
  onViewModeChange,
  readerName,
  availablePoints,
  readers,
  selectedReaderId,
  onSelectReader,
  children,
}: ReaderLayoutProps) {
  const readerOptions: SelectOption[] = readers.map((reader) => ({
    value: reader.id,
    label: `${reader.name} — B$ ${reader.availablePoints}`,
  }));

  return (
    <div className="min-h-screen bg-neutral text-slate-900 flex flex-col">
      {/* Link de salto rápido para leitores de tela e navegação via teclado (eMAG) */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:text-primary-dark focus:px-4 focus:py-2 focus:rounded-md focus:font-bold focus:shadow-md"
      >
        Pular para o conteúdo principal
      </a>

      {/* Cabeçalho Institucional */}
      <header className="bg-primary-dark text-white shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center shrink-0">
                <BookOpen size={22} aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-base sm:text-lg font-bold leading-tight truncate">
                  Bibliomoedas
                </p>
                <p className="text-xs text-blue-100 truncate">
                  Biblioteca Pública &ldquo;Nina Silva&rdquo;
                </p>
              </div>
            </div>

            {/* Resumo rápido de saldo disponível no topo (mobile) */}
            <div
              className="flex md:hidden items-center gap-2 bg-white/10 border border-white/20 rounded-full px-3 py-1.5 shrink-0"
              aria-label={`Saldo disponível de ${readerName}: ${availablePoints} Bibliomoedas`}
            >
              <Coins size={16} aria-hidden="true" className="text-gold shrink-0" />
              <span className="text-xs font-bold whitespace-nowrap">
                B$ {availablePoints}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-center md:justify-end gap-2.5">
            {/* Resumo rápido de saldo disponível no topo (desktop >= 768px) */}
            <div
              className="hidden md:flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-3 py-1.5 shrink-0"
              aria-label={`Saldo disponível de ${readerName}: ${availablePoints} Bibliomoedas`}
            >
              <Coins size={16} aria-hidden="true" className="text-gold shrink-0" />
              <span className="text-sm font-bold whitespace-nowrap">
                B$ {availablePoints}
              </span>
            </div>

            <ProfileSwitcher
              viewMode={viewMode}
              onViewModeChange={onViewModeChange}
            />
          </div>
        </div>

        {/* Barra de Navegação: fixa no rodapé abaixo de 768px e no cabeçalho em md+ */}
        <nav
          aria-label="Navegação principal do leitor"
          className="fixed bottom-0 inset-x-0 z-40 md:static md:z-auto bg-white text-slate-700 border-t md:border-t-0 md:border-b border-slate-200 shadow-[0_-4px_12px_rgba(15,23,42,0.08)] md:shadow-none pb-[env(safe-area-inset-bottom)] md:pb-0"
        >
          <div className="max-w-5xl mx-auto px-2 sm:px-6">
            <ul className="grid grid-cols-5 md:flex md:gap-2 py-1">
              {NAVIGATION_ITEMS.map((item) => {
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
                      <Icon size={18} aria-hidden="true" />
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

        {/* Faixa discreta e responsiva para troca rápida de leitor nos testes de usabilidade (MVP) */}
        {readerOptions.length > 0 && (
          <div className="bg-slate-50 text-slate-900 border-b border-slate-200">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 py-[1.125rem] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <p className="text-xs text-slate-600 inline-flex items-center gap-1.5">
                <Users
                  size={15}
                  aria-hidden="true"
                  className="text-primary shrink-0"
                />
                <span>
                  Simulação de perfil para testes de usabilidade (MVP)
                </span>
              </p>

              <div className="w-full sm:max-w-sm">
                <Select
                  label="Leitor ativo (teste):"
                  options={readerOptions}
                  value={selectedReaderId}
                  onChange={onSelectReader}
                />
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Conteúdo Principal da Aba Ativa */}
      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-8 focus:outline-none"
      >
        {children}
      </main>

      {/* Rodapé Institucional Simples */}
      <footer className="bg-white border-t border-slate-200 py-4 px-4 mb-16 md:mb-0 text-center text-xs text-slate-600">
        Programa Bibliomoedas (B$) • Biblioteca Pública Municipal de Assis
        &ldquo;Nina Silva&rdquo; — Visão do Leitor
      </footer>
    </div>
  );
}
