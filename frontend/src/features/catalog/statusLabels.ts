import type { GameStatus } from './types'

export const STATUS_LABELS: Record<GameStatus, string> = {
  QUERO_JOGAR: 'Quero jogar',
  JOGANDO: 'Jogando',
  ZERADO: 'Zerado',
  ABANDONADO: 'Abandonado',
}

export const STATUS_OPTIONS: GameStatus[] = ['QUERO_JOGAR', 'JOGANDO', 'ZERADO', 'ABANDONADO']