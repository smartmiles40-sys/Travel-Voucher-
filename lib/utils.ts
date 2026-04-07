export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
}

export function formatDatePtBr(date: string): string {
  const months = [
    'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
    'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'
  ]
  const d = new Date(date + 'T00:00:00')
  return `${d.getDate()} de ${months[d.getMonth()]} de ${d.getFullYear()}`
}

export function formatDateRange(start: string, end: string): string {
  const months = [
    'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
    'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'
  ]
  const s = new Date(start + 'T00:00:00')
  const e = new Date(end + 'T00:00:00')

  const sMonth = months[s.getMonth()]
  const eMonth = months[e.getMonth()]
  const sYear = s.getFullYear()
  const eYear = e.getFullYear()

  if (sYear === eYear && s.getMonth() === e.getMonth()) {
    return `${s.getDate()} a ${e.getDate()} de ${eMonth} de ${eYear}`
  }
  if (sYear === eYear) {
    return `${s.getDate()} de ${sMonth} → ${e.getDate()} de ${eMonth} de ${eYear}`
  }
  return `${s.getDate()} de ${sMonth} de ${sYear} → ${e.getDate()} de ${eMonth} de ${eYear}`
}

export function formatInputDate(date: string): string {
  // Converts ISO date to input[type=date] format (YYYY-MM-DD)
  return date.split('T')[0]
}

export const CATEGORY_LABELS: Record<string, string> = {
  aereo: 'Aéreo',
  hospedagem: 'Hospedagem',
  transfer: 'Transfer',
  seguro: 'Seguro',
  outros: 'Outros',
}

export const CATEGORY_ICONS: Record<string, string> = {
  aereo: '✈️',
  hospedagem: '🏨',
  transfer: '🚌',
  seguro: '🛡️',
  outros: '📄',
}

export const CATEGORIES = ['aereo', 'hospedagem', 'transfer', 'seguro', 'outros'] as const
export type Category = typeof CATEGORIES[number]
