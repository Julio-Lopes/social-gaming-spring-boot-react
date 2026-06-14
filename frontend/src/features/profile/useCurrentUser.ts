import { useQuery } from '@tanstack/react-query'
import { getMe } from './profileApi'

export function useCurrentUser() {
  return useQuery({ queryKey: ['me'], queryFn: getMe })
}