import type { User } from '../types/library';

/**
 * Recalcula automaticamente o nível de gamificação do leitor com base nos Pontos Totais:
 * Bronze (0–49), Prata (50–99), Ouro (100–199) e Diamante (200+).
 */
export function calculateReaderLevel(totalPoints: number): User['level'] {
  if (totalPoints >= 200) {
    return 'diamond';
  }
  if (totalPoints >= 100) {
    return 'gold';
  }
  if (totalPoints >= 50) {
    return 'silver';
  }
  return 'bronze';
}

// Rótulos em português para exibição amigável dos níveis na interface.
export const READER_LEVEL_LABELS: Record<User['level'], string> = {
  bronze: 'Bronze',
  silver: 'Prata',
  gold: 'Ouro',
  diamond: 'Diamante',
};
