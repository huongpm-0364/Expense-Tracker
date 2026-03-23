'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import type { Transaction, Category, CreateTransactionInput } from '@/types'

const schema = z.object({
  type: z.enum(['income', 'expense']),
  amount: z.coerce.number().positive('Số tiền phải lớn hơn 0'),
  description: z.string().optional(),
  note: z.string().optional(),
  transaction_date: z.string().min(1, 'Vui lòng chọn ngày'),
  category_id: z.string().optional(),
})

type FormData = z.infer<typeof schema>

interface TransactionFormProps {
  transaction?: Transaction | null
  categories: Category[]
  onSuccess: () => void
  onCancel: () => void
}

export function TransactionForm({ transaction, categories, onSuccess, onCancel }: TransactionFormProps) {
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<FormData>({
// eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(schema) as any,
    defaultValues: transaction
      ? {
          type: transaction.type,
          amount: transaction.amount,
          description: transaction.description || '',
          note: transaction.note || '',
          transaction_date: transaction.transaction_date,
          category_id: transaction.category_id || '',
        }
      : {
          type: 'expense',
          transaction_date: new Date().toISOString().slice(0, 10),
        },
  })

  const selectedType = watch('type')

  const filteredCategories = categories.filter(c => c.type === selectedType)
  const categoryOptions = [
    { value: '', label: '-- Chọn danh mục --' },
    ...filteredCategories.map(c => ({ value: c.id, label: c.name })),
  ]

  const typeOptions = [
    { value: 'expense', label: '💸 Chi tiêu' },
    { value: 'income', label: '💰 Thu nhập' },
  ]

  const onSubmit = async (data: FormData) => {
    const payload: CreateTransactionInput = {
      type: data.type,
      amount: data.amount,
      description: data.description || undefined,
      note: data.note || undefined,
      transaction_date: data.transaction_date,
      category_id: data.category_id || undefined,
    }

    const url = transaction ? `/api/transactions/${transaction.id}` : '/api/transactions'
    const method = transaction ? 'PUT' : 'POST'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    if (res.ok) {
      onSuccess()
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Select
        label="Loại giao dịch"
        options={typeOptions}
        error={errors.type?.message}
        {...register('type')}
      />

      <Input
        label="Số tiền (VNĐ)"
        type="number"
        placeholder="0"
        error={errors.amount?.message}
        {...register('amount')}
      />

      <Select
        label="Danh mục"
        options={categoryOptions}
        error={errors.category_id?.message}
        {...register('category_id')}
      />

      <Input
        label="Ngày giao dịch"
        type="date"
        error={errors.transaction_date?.message}
        {...register('transaction_date')}
      />

      <Input
        label="Mô tả"
        placeholder="Ăn trưa, tiền xăng, lương..."
        error={errors.description?.message}
        {...register('description')}
      />

      <Input
        label="Ghi chú (tùy chọn)"
        placeholder="Thêm ghi chú..."
        error={errors.note?.message}
        {...register('note')}
      />

      <div className="flex gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
          Hủy
        </Button>
        <Button
          type="submit"
          loading={isSubmitting}
          className="flex-1"
          variant={selectedType === 'income' ? 'primary' : 'primary'}
        >
          {transaction ? 'Cập nhật' : 'Thêm giao dịch'}
        </Button>
      </div>
    </form>
  )
}
