const KB = 1024
const MB = KB * 1024
const GB = MB * 1024

const decimal = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 1 })
const integer = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 0 })

export const formatBytes = (bytes: number): string => {
  if (bytes >= GB) return `${decimal.format(bytes / GB)} GB`
  if (bytes >= MB) return `${integer.format(bytes / MB)} MB`
  if (bytes === 0) return '0 KB'
  return `${integer.format(Math.max(1, Math.round(bytes / KB)))} KB`
}

const dateFormat = new Intl.DateTimeFormat('es-PE', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'America/Lima',
})

export const formatUploadDate = (date: Date): string => dateFormat.format(date)
