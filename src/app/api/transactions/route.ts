import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import type { CreateTransactionInput, TransactionFilters } from '@/types'

export async function GET(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const filters: TransactionFilters = {
    type: (searchParams.get('type') as TransactionFilters['type']) || 'all',
    category_id: searchParams.get('category_id') || undefined,
    date_from: searchParams.get('date_from') || undefined,
    date_to: searchParams.get('date_to') || undefined,
    search: searchParams.get('search') || undefined,
    sort_by: (searchParams.get('sort_by') as TransactionFilters['sort_by']) || 'transaction_date',
    sort_order: (searchParams.get('sort_order') as 'asc' | 'desc') || 'desc',
    page: parseInt(searchParams.get('page') || '1'),
    per_page: parseInt(searchParams.get('per_page') || '20'),
  }

  let query = supabase
    .from('transactions')
    .select('*, category:categories(*)', { count: 'exact' })
    .eq('user_id', user.id)

  if (filters.type && filters.type !== 'all') {
    query = query.eq('type', filters.type)
  }
  if (filters.category_id) {
    query = query.eq('category_id', filters.category_id)
  }
  if (filters.date_from) {
    query = query.gte('transaction_date', filters.date_from)
  }
  if (filters.date_to) {
    query = query.lte('transaction_date', filters.date_to)
  }
  if (filters.search) {
    query = query.ilike('description', `%${filters.search}%`)
  }

  const sortColumn = filters.sort_by || 'transaction_date'
  const ascending = filters.sort_order === 'asc'
  query = query.order(sortColumn, { ascending })

  const page = filters.page || 1
  const perPage = filters.per_page || 20
  const from = (page - 1) * perPage
  const to = from + perPage - 1
  query = query.range(from, to)

  const { data, error, count } = await query

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({
    data,
    total: count || 0,
    page,
    per_page: perPage,
    total_pages: Math.ceil((count || 0) / perPage),
  })
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body: CreateTransactionInput = await request.json()

  const { data, error } = await supabase
    .from('transactions')
    .insert({
      ...body,
      user_id: user.id,
    })
    .select('*, category:categories(*)')
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data, { status: 201 })
}
