import { formatRelativeTime } from '../formatRelativeTime'

describe('formatRelativeTime', () => {
  it('retorna "agora mesmo" para data atual', () => {
    expect(formatRelativeTime(new Date().toISOString())).toBe('agora mesmo')
  })

  it('retorna "agora mesmo" para null (fallback seguro)', () => {
    expect(formatRelativeTime(null)).toBe('agora mesmo')
  })

  it('retorna "agora mesmo" para undefined (fallback seguro)', () => {
    expect(formatRelativeTime(undefined)).toBe('agora mesmo')
  })

  it('retorna "agora mesmo" para string vazia (fallback seguro)', () => {
    expect(formatRelativeTime('')).toBe('agora mesmo')
  })

  it('formata minutos atrás corretamente', () => {
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString()
    expect(formatRelativeTime(fiveMinutesAgo)).toMatch(/5 minutos/)
  })

  it('formata horas atrás corretamente', () => {
    const threeHoursAgo = new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString()
    expect(formatRelativeTime(threeHoursAgo)).toMatch(/3 horas/)
  })

  it('formata dias atrás de forma relativa', () => {
    const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    const result = formatRelativeTime(twoDaysAgo)
    expect(result).toMatch(/anteontem|2 dias/)
  })

  it('trata string ISO sem offset Z como UTC sem quebrar', () => {
    const result = formatRelativeTime('2020-01-01T00:00:00')
    expect(result).not.toContain('NaN')
    expect(result.length).toBeGreaterThan(0)
  })

  it('trata array de data (formato Jackson sem JavaTimeModule) sem quebrar', () => {
    const result = formatRelativeTime([2020, 1, 1, 12, 0, 0] as unknown as string)
    expect(result).not.toContain('NaN')
    expect(result.length).toBeGreaterThan(0)
  })

  it('trata timestamp numérico sem quebrar', () => {
    const result = formatRelativeTime((Date.now() - 60000) as unknown as string)
    expect(result).toMatch(/1 minuto|agora mesmo/)
  })
})