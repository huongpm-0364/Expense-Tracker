'use client'

import { useState } from 'react'
import { Pencil, Trash2, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { formatCurrency, formatDate, cn } from '@/lib/utils'
import type { Transaction } from '@/types'

interface TransactionTableProps {
  transactions: Transaction[]
  isLoading: boolean
  total: number
  page: number
  perPage: number
  onPageChange: (page: number) => void
  onEdit: (tx: Transaction) => void
  onDelete: () => void
}

export function TransactionTable({
  transactions,
  isLoading,
  total,
  page,
  perPage,
  onPageChange,
  onEdit,
  onDelete,
}: TransactionTableProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const totalPages = Math.ceil(total / perPage)

  const handleDelete = async (id: string) => {
    if (!confirm('Bạn có chắc muốn xóa giao dịch này?')) return
    setDeletingId(id)
    try {
      await fetch(`/api/transactions/${id}`, { method: 'DELETE' })
      onDelete()
    } finally {
      setDeletingId(null)
    }
  }

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="divide-y divide-gray-50">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="px-6 py-4 flex items-center gap-4 animate-pulse">
              <div className="w-8 h-8 rounded-full bg-gray-200" />
              <div className="flex-1 space-y-2">
                <div className="h-3.5 w-48 bg-gray-200 rounded" />
                <div className="h-3 w-28 bg-gray-100 rounded" />
              </div>
              <div className="h-4 w-24 bg-gray-200 rounded" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (transactions.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-16 text-center">
        <div className="text-4xl mb-3">💸</div>
        <p className="text-gray-500 font-medium">Không có giao dịch nào</p>
        <p className="text-gray-400 text-sm mt-1">Thêm giao dịch đầu tiên của bạn</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Ngày</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Mô tả</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Danh mục</th>
              <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Số tiền</th>
              <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {transactions.map(tx => (
              <tr key={tx.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">
                  {formatDate(tx.transaction_date)}
                </td>
                <td className="px-6 py-4">
                  <p className="text-sm font-medium text-gray-900">
                    {tx.description || '(Không có mô tả)'}
                  </p>
                  {tx.note && <p className="text-xs text-gray-400 mt-0.5">{tx.note}</p>}
                </td>
                <td className="px-6 py-4">
                  {tx.category && (
                    <span
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
                      style={{
                        backgroundColor: tx.category.color + '20',
                        color: tx.category.color,
                      }}
                    >
                      {tx.category.name}
                    </span>
                  )}
                </td>
                <td className={cn(
                  'px-6 py-4 text-sm font-semibold text-right whitespace-nowrap',
                  tx.type === 'income' ? 'text-green-600' : 'text-red-600'
                )}>
                  {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      onClick={() => onEdit(tx)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(tx.id)}
                      disabled={deletingId === tx.id}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile list */}
      <div className="md:hidden divide-y divide-gray-50">
        {transactions.map(tx => (
          <div key={tx.id} className="px-4 py-4 flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 text-sm"
              style={{ backgroundColor: (tx.category?.color || '#6366f1') + '20' }}
            >
              {tx.type === 'income' ? '↑' : '↓'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {tx.description || tx.category?.name || '—'}
              </p>
              <p className="text-xs text-gray-400">
                {formatDate(tx.transaction_date)} · {tx.category?.name}
              </p>
            </div>
            <div className="text-right flex-shrink-0">
              <p className={cn('text-sm font-semibold', tx.type === 'income' ? 'text-green-600' : 'text-red-600')}>
                {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
              </p>
              <div className="flex gap-1 mt-1 justify-end">
                <button onClick={() => onEdit(tx)} className="p-1 text-gray-400 hover:text-indigo-600">
                  <Pencil className="w-3 h-3" />
                </button>
                <button onClick={() => handleDelete(tx.id)} className="p-1 text-gray-400 hover:text-red-600">
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
          <p className="text-sm text-gray-500">
            Hiển thị {Math.min((page - 1) * perPage + 1, total)}–{Math.min(page * perPage, total)} / {total}
          </p>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onPageChange(page - 1)}
              disabled={page === 1}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            {[...Array(Math.min(totalPages, 5))].map((_, i) => {
              const p = i + 1
              return (
                <button
                  key={p}
                  onClick={() => onPageChange(p)}
                  className={cn(
                    'w-8 h-8 rounded-lg text-sm font-medium transition-colors',
                    p === page
                      ? 'bg-indigo-600 text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  )}
                >
                  {p}
                </button>
              )
            })}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onPageChange(page + 1)}
              disabled={page === totalPages}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
