import { AxiosError } from 'axios'
import type { ApiErrorResponse } from './types'

export function getErrorMessage(error: unknown, fallback = 'Algo deu errado. Tente novamente.'): string {
  if (error instanceof AxiosError) {
    const data = error.response?.data as ApiErrorResponse | undefined

    if (data?.message) {
      return data.message
    }
  }

  return fallback
}