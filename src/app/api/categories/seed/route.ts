import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Check if user already has categories
  const { count } = await supabase
    .from('categories')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id)

  if (count && count > 0) {
    return NextResponse.json({ message: 'Categories already seeded', count })
  }

  const defaultCategories = [
    { name: 'Lương', type: 'income', color: '#22c55e', icon: 'briefcase', is_default: true },
    { name: 'Thưởng', type: 'income', color: '#16a34a', icon: 'gift', is_default: true },
    { name: 'Đầu tư', type: 'income', color: '#15803d', icon: 'trending-up', is_default: true },
    { name: 'Thu nhập khác', type: 'income', color: '#4ade80', icon: 'plus-circle', is_default: true },
    { name: 'Ăn uống', type: 'expense', color: '#ef4444', icon: 'utensils', is_default: true },
    { name: 'Di chuyển', type: 'expense', color: '#f97316', icon: 'car', is_default: true },
    { name: 'Mua sắm', type: 'expense', color: '#a855f7', icon: 'shopping-bag', is_default: true },
    { name: 'Giải trí', type: 'expense', color: '#ec4899', icon: 'gamepad-2', is_default: true },
    { name: 'Hóa đơn & tiện ích', type: 'expense', color: '#3b82f6', icon: 'file-text', is_default: true },
    { name: 'Sức khỏe', type: 'expense', color: '#06b6d4', icon: 'heart', is_default: true },
    { name: 'Giáo dục', type: 'expense', color: '#8b5cf6', icon: 'book', is_default: true },
    { name: 'Chi tiêu khác', type: 'expense', color: '#6b7280', icon: 'more-horizontal', is_default: true },
  ]

  const { data, error } = await supabase
    .from('categories')
    .insert(defaultCategories.map(c => ({ ...c, user_id: user.id })))
    .select()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ message: 'Seeded successfully', data }, { status: 201 })
}
