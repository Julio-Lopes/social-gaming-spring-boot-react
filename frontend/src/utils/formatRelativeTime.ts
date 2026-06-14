const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 60 * 60 * 24 * 365],
  ['month', 60 * 60 * 24 * 30],
  ['week', 60 * 60 * 24 * 7],
  ['day', 60 * 60 * 24],
  ['hour', 60 * 60],
  ['minute', 60],
]

const formatter = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' })

function parseDate(value: unknown): Date {
  if (!value) return new Date()

  if (Array.isArray(value)) {
    const [year, month, day, hour = 0, min = 0, sec = 0] = value as number[]
    return new Date(Date.UTC(year, month - 1, day, hour, min, sec))
  }

  if (typeof value === 'number') {
    return new Date(value)
  }

  const str = String(value)
  if (!str.endsWith('Z') && !str.includes('+') && !/[+-]\d{2}:\d{2}$/.test(str)) {
    return new Date(str + 'Z')
  }
  return new Date(str)
}

export function formatRelativeTime(value: unknown): string {
  if (value === null || value === undefined || value === '') return 'agora mesmo'

  const date = parseDate(value)
  if (isNaN(date.getTime())) return 'agora mesmo'

  const diffSeconds = Math.round((Date.now() - date.getTime()) / 1000)

  for (const [unit, secondsInUnit] of UNITS) {
    if (diffSeconds >= secondsInUnit) {
      return formatter.format(-Math.floor(diffSeconds / secondsInUnit), unit)
    }
  }

  return 'agora mesmo'
}