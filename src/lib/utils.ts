import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear } from 'date-fns'
import { vi } from 'date-fns/locale'
import type { DateRange } from '@/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// =============================================
// Currency formatting
// =============================================
export function formatCurrency(amount: number, currency = 'VND'): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency,
    maximumFractionDigits: currency === 'VND' ? 0 : 2,
  }).format(amount)
}

export function formatNumber(amount: number): string {
  return new Intl.NumberFormat('vi-VN').format(amount)
}

// =============================================
// Date formatting
// =============================================
export function formatDate(date: string | Date, pattern = 'dd/MM/yyyy'): string {
  return format(new Date(date), pattern, { locale: vi })
}

export function formatDateFull(date: string | Date): string {
  return format(new Date(date), "EEEE, dd 'tháng' MM, yyyy", { locale: vi })
}

export function getDateRangeBounds(range: DateRange, customFrom?: string, customTo?: string) {
  const now = new Date()

  switch (range) {
    case 'day':
      return { from: startOfDay(now), to: endOfDay(now) }
    case 'week':
      return { from: startOfWeek(now, { weekStartsOn: 1 }), to: endOfWeek(now, { weekStartsOn: 1 }) }
    case 'month':
      return { from: startOfMonth(now), to: endOfMonth(now) }
    case 'year':
      return { from: startOfYear(now), to: endOfYear(now) }
    case 'custom':
      return {
        from: customFrom ? new Date(customFrom) : startOfMonth(now),
        to: customTo ? new Date(customTo) : endOfMonth(now),
      }
    default:
      return { from: startOfMonth(now), to: endOfMonth(now) }
  }
}

// =============================================
// CSV Export
// =============================================
export function exportToCSV(data: Record<string, unknown>[], filename: string) {
  if (data.length === 0) return

  const headers = Object.keys(data[0])
  const csvRows = [
    headers.join(','),
    ...data.map(row =>
      headers.map(header => {
        const val = row[header]
        const escaped = String(val ?? '').replace(/"/g, '""')
        return `"${escaped}"`
      }).join(',')
    )
  ]

  const csvContent = '\uFEFF' + csvRows.join('\n') // BOM for UTF-8 Excel support
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${filename}.csv`
  link.click()
  URL.revokeObjectURL(url)
}

// =============================================
// Misc utils
// =============================================
export function getTransactionTypeLabel(type: 'income' | 'expense'): string {
  return type === 'income' ? 'Thu nhập' : 'Chi tiêu'
}

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str
  return str.slice(0, maxLength) + '...'
}
