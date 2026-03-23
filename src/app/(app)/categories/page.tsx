'use client'

import { useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Modal } from '@/components/ui/Modal'
import { Card, CardContent } from '@/components/ui/Card'
import { useCategories } from '@/hooks/useCategories'
import type { Category, CreateCategoryInput } from '@/types'

const PRESET_COLORS = [
  '#6366f1', '#22c55e', '#ef4444', '#f97316', '#a855f7',
  '#ec4899', '#06b6d4', '#8b5cf6', '#16a34a', '#dc2626',
]

const schema = z.object({
  name: z.string().min(1, 'Tên danh mục không được trống'),
  type: z.enum(['income', 'expense']),
  color: z.string().min(1),
  icon: z.string().min(1),
})

type FormData = z.infer<typeof schema>

function CategoryForm({
  category,
  onSuccess,
  onCancel,
}: {
  category?: Category | null
  onSuccess: () => void
  onCancel: () => void
}) {
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: category
      ? { name: category.name, type: category.type, color: category.color, icon: category.icon }
      : { type: 'expense', color: '#6366f1', icon: 'tag' },
  })

  const selectedColor = watch('color')

  const onSubmit = async (data: FormData) => {
    const payload: CreateCategoryInput = data
    const url = category ? `/api/categories/${category.id}` : '/api/categories'
    const method = category ? 'PUT' : 'POST'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    if (res.ok) onSuccess()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Select
        label="Loại"
        options={[
          { value: 'expense', label: '💸 Chi tiêu' },
          { value: 'income', label: '💰 Thu nhập' },
        ]}
        error={errors.type?.message}
        {...register('type')}
      />

      <Input
        label="Tên danh mục"
        placeholder="VD: Ăn uống, Lương..."
        error={errors.name?.message}
        {...register('name')}
      />

      <Input
        label="Icon (Lucide icon name)"
        placeholder="VD: tag, car, utensils..."
        error={errors.icon?.message}
        {...register('icon')}
      />

      <div>
        <p className="text-sm font-medium text-gray-700 mb-2">Màu sắc</p>
        <div className="flex items-center gap-2 flex-wrap">
          {PRESET_COLORS.map(color => (
            <button
              key={color}
              type="button"
              onClick={() => setValue('color', color)}
              className="w-8 h-8 rounded-full border-2 transition-transform hover:scale-110"
              style={{
                backgroundColor: color,
                borderColor: selectedColor === color ? '#1e293b' : 'transparent',
              }}
            />
          ))}
          <input
            type="color"
            {...register('color')}
            className="w-8 h-8 rounded-full cursor-pointer border border-gray-300"
          />
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onCancel} className="flex-1">Hủy</Button>
        <Button type="submit" loading={isSubmitting} className="flex-1">
          {category ? 'Cập nhật' : 'Tạo danh mục'}
        </Button>
      </div>
    </form>
  )
}

export default function CategoriesPage() {
  const { categories, isLoading, refetch } = useCategories()
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [activeTab, setActiveTab] = useState<'expense' | 'income'>('expense')

  const handleDelete = async (id: string) => {
    if (!confirm('Xóa danh mục này? Các giao dịch liên quan sẽ mất danh mục.')) return
    await fetch(`/api/categories/${id}`, { method: 'DELETE' })
    refetch()
  }

  const handleEdit = (cat: Category) => {
    setEditingCategory(cat)
    setIsFormOpen(true)
  }

  const handleClose = () => {
    setIsFormOpen(false)
    setEditingCategory(null)
  }

  const filtered = categories.filter(c => c.type === activeTab)

  return (
    <div className="p-4 lg:p-8 space-y-5 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Danh mục</h1>
          <p className="text-sm text-gray-500 mt-0.5">Quản lý danh mục thu/chi</p>
        </div>
        <Button size="sm" onClick={() => setIsFormOpen(true)}>
          <Plus className="w-4 h-4" />
          Thêm danh mục
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
        {(['expense', 'income'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab === 'expense' ? '💸 Chi tiêu' : '💰 Thu nhập'}
          </button>
        ))}
      </div>

      {/* Category grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-24 bg-gray-200 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <p className="text-gray-500 font-medium">Chưa có danh mục nào</p>
          <Button className="mt-4" size="sm" onClick={() => setIsFormOpen(true)}>
            <Plus className="w-4 h-4" /> Thêm ngay
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {filtered.map(cat => (
            <Card key={cat.id} className="group relative overflow-hidden hover:shadow-md transition-shadow">
              <CardContent className="flex flex-col items-center gap-2 py-5">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl"
                  style={{ backgroundColor: cat.color + '20' }}
                >
                  <span style={{ color: cat.color }}>
                    {/* Icon placeholder */}
                    ●
                  </span>
                </div>
                <p className="text-sm font-medium text-gray-900 text-center line-clamp-1">
                  {cat.name}
                </p>
                {cat.is_default && (
                  <span className="text-xs text-gray-400">Mặc định</span>
                )}
              </CardContent>

              {/* Actions overlay */}
              <div className="absolute top-2 right-2 hidden group-hover:flex items-center gap-1">
                <button
                  onClick={() => handleEdit(cat)}
                  className="p-1.5 rounded-lg bg-white shadow-sm text-gray-400 hover:text-indigo-600 transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                {!cat.is_default && (
                  <button
                    onClick={() => handleDelete(cat.id)}
                    className="p-1.5 rounded-lg bg-white shadow-sm text-gray-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Color accent */}
              <div
                className="absolute bottom-0 left-0 right-0 h-1 opacity-60"
                style={{ backgroundColor: cat.color }}
              />
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={isFormOpen}
        onClose={handleClose}
        title={editingCategory ? 'Chỉnh sửa danh mục' : 'Thêm danh mục mới'}
      >
        <CategoryForm
          category={editingCategory}
          onSuccess={() => { handleClose(); refetch() }}
          onCancel={handleClose}
        />
      </Modal>
    </div>
  )
}
