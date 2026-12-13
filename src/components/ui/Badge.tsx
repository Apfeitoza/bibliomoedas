import React from 'react';
import { Trophy } from 'lucide-react';

export type BadgeLevel = 'bronze' | 'silver' | 'gold' | 'diamond';
export type BadgeStatus =
  | 'available'
  | 'borrowed'
  | 'reserved'
  | 'active'
  | 'returned'
  | 'overdue';

interface BadgeProps {
  level?: BadgeLevel;
  status?: BadgeStatus;
  children?: React.ReactNode;
}

/**
 * Badge para status ou nível de gamificação.
 * Exemplo: <Badge level="gold">Ouro</Badge>
 */
export function Badge({ level, status, children }: BadgeProps) {
  let color = '';
  if (level) {
    color = {
      bronze: 'bg-[#FFB300] text-slate-900',
      silver: 'bg-[#B0B0B0] text-slate-900',
      gold: 'bg-[#FFD700] text-slate-900',
      diamond: 'bg-[#8B5CF6] text-white',
    }[level];
  } else if (status) {
    color = {
      available: 'bg-success text-slate-900',
      borrowed: 'bg-warning text-slate-900',
      reserved: 'bg-[#FFD700] text-slate-900',
      active: 'bg-primary text-white',
      returned: 'bg-success text-slate-900',
      overdue: 'bg-error text-white',
    }[status];
  }
  return (
    <span
      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${color}`}
      aria-label={level || status}
    >
      {level && <Trophy size={14} aria-hidden="true" />}
      {children}
    </span>
  );
}
