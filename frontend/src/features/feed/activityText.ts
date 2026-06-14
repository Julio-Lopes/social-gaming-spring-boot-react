import type { ActivityType } from './types'

const PHRASES: Record<ActivityType, string> = {
  started_playing: 'começou a jogar',
  completed: 'zerou',
  added_favorite: 'adicionou aos favoritos',
  rated: 'avaliou',
}

export function getActivityPhrase(activityType: ActivityType): string {
  return PHRASES[activityType] ?? 'atualizou'
}