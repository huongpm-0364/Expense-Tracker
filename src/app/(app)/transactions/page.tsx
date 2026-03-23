'use client'

import { useState, useCallback } from 'react'
import { Plus, Search, Filter, Download } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import { Card } from '@/components/ui/Card'
import { Modal } from '@/components/ui/Modal'
import { TransactionForm } from '@/components/transactions/TransactionForm'
import { TransactionTable } from '@/components/transactions/TransactionTable'
import { useTransactions } from '@/hooks/useTransactions'
import { useCategories } from '@/hooks/useCategories'
import { exportToCSV, formatDate } from '@/lib/utils'
import type { Transaction, TransactionFilters } from '@/types'

export default function TransactionsPage() {
  const [filters, setFilters] = useState<TransactionFilters>({
    type: 'all',
    sort_by: 'transaction_date',
    sort_order: 'desc',
    page: 1,
    per_page: 20,
  })
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null)
  const [searchValue, setSearchValue] = useState('')

  const { data, isLoading, refetch } = useTransactions(filters)
  const { categories } = useCategories()

  const handleSearch = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setSearchValue(value)
    setFilters(prev => ({ ...prev, search: value || undefined, page: 1 }))
  }, [])

  const handleExportCSV = () => {
    if (!data?.data) return
    const rows = data.data.map((tx: Transaction) => ({
      'Ngày': formatDate(tx.transaction_date),
      'Loại': tx.type === 'income' ? 'Thu nhập' : 'Chi tiêu',
      'Danh mục': tx.category?.name || '',
      'Mô tả': tx.description || '',
      'Số tiền': tx.amount,
      'Ghi chú': tx.note || '',
    }))
    exportToCSV(rows, `transactions-${new Date().toISOString().slice(0, 10)}`)
  }

  const handleEdit = (tx: Transaction) => {
    setEditingTransaction(tx)
    setIsFormOpen(true)
  }

  const handleClose = () => {
    setIsFormOpen(false)
    setEditingTransaction(null)
  }

  const handleSuccess = () => {
    handleClose()
    refetch()
  }

  const categoryOptions = [
    { value: '', label: 'Tất cả danh mục' },
    ...categories.map((c: import('@/types').Category) => ({ value: c.id, label: c.name })),
  ]

  const typeOptions = [
    { value: 'all', label: 'Tất cả loại' },
    { value: 'income', label: 'Thu nhập' },
    { value: 'expense', label: 'Chi tiêu' },
  ]

  return (
    <div className="p-4 lg:p-8 space-y-5 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Giao dịch</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {data ? `${data.total} giao dịch` : 'Quản lý thu/chi của bạn'}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={handleExportCSV}>
            <Download className="w-4 h-4" />
            Xuất CSV
          </Button>
          <Button size="sm" onClick={() => setIsFormOpen(true)}>
            <Plus className="w-4 h-4" />
            Thêm giao dịch
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchValue}
              onChange={handleSearch}
              placeholder="Tìm kiếm mô tả..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="w-4 h-4 text-gray-400 flex-shrink-0" />

            <Select
              options={typeOptions}
              value={filters.type || 'all'}
              onChange={e => setFilters(prev => ({ ...prev, type: e.target.value as TransactionFilters['type'], page: 1 }))}
              className="min-w-[130px]"
            />

            <Select
              options={categoryOptions}
              value={filters.category_id || ''}
              onChange={e => setFilters(prev => ({ ...prev, category_id: e.target.value || undefined, page: 1 }))}
              className="min-w-[150px]"
            />

            <input
              type="date"
              value={filters.date_from || ''}
              onChange={e => setFilters(prev => ({ ...prev, date_from: e.target.value || undefined, page: 1 }))}
              className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <span className="text-gray-400 text-sm">→</span>
            <input
              type="date"
              value={filters.date_to || ''}
              onChange={e => setFilters(prev => ({ ...prev, date_to: e.target.value || undefined, page: 1 }))}
              className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
      </Card>

      {/* Table */}
      <TransactionTable
        transactions={data?.data || []}
        isLoading={isLoading}
        onEdit={handleEdit}
        onDelete={() => refetch()}
        total={data?.total || 0}
        page={filters.page || 1}
        perPage={filters.per_page || 20}
        onPageChange={(p: number) => setFilters(prev => ({ ...prev, page: p }))}
      />

      {/* Form Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={handleClose}
        title={editingTransaction ? 'Chỉnh sửa giao dịch' : 'Thêm giao dịch mới'}
        size="md"
      >
        <TransactionForm
          transaction={editingTransaction}
          categories={categories}
          onSuccess={handleSuccess}
          onCancel={handleClose}
        />
      </Modal>
    </div>
  )
}
