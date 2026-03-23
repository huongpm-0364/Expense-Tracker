import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { startOfMonth, endOfMonth, eachDayOfInterval, format } from 'date-fns'
import type { CategorySummary, DailyBalance, Transaction } from '@/types'

export async function GET(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const year = parseInt(searchParams.get('year') || String(new Date().getFullYear()))
  const month = parseInt(searchParams.get('month') || String(new Date().getMonth() + 1))

  const fromDate = format(startOfMonth(new Date(year, month - 1)), 'yyyy-MM-dd')
  const toDate = format(endOfMonth(new Date(year, month - 1)), 'yyyy-MM-dd')

  // Get all transactions for the period
  const { data: transactions, error } = await supabase
    .from('transactions')
    .select('*, category:categories(*)')
    .eq('user_id', user.id)
    .gte('transaction_date', fromDate)
    .lte('transaction_date', toDate)
    .order('transaction_date', { ascending: true })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  const txList = (transactions as Transaction[]) || []

  // Monthly summary
  const totalIncome = txList
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0)

  const totalExpense = txList
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0)

  const summary = {
    total_income: totalIncome,
    total_expense: totalExpense,
    net_balance: totalIncome - totalExpense,
  }

  // Category summaries
  const categoryMap = new Map<string, CategorySummary>()

  txList.forEach(t => {
    if (!t.category) return
    const key = t.category_id || 'uncategorized'
    const existing = categoryMap.get(key)
    if (existing) {
      existing.total += Number(t.amount)
      existing.count += 1
    } else {
      categoryMap.set(key, {
        category_id: t.category.id,
        category_name: t.category.name,
        category_color: t.category.color,
        category_icon: t.category.icon,
        type: t.type,
        total: Number(t.amount),
        count: 1,
        percentage: 0,
      })
    }
  })

  const categorySummaries = Array.from(categoryMap.values()).map(cs => ({
    ...cs,
    percentage: cs.type === 'expense'
      ? totalExpense > 0 ? (cs.total / totalExpense) * 100 : 0
      : totalIncome > 0 ? (cs.total / totalIncome) * 100 : 0,
  }))

  // Daily balances
  const days = eachDayOfInterval({
    start: new Date(fromDate),
    end: new Date(toDate),
  })

  const dailyMap = new Map<string, DailyBalance>()
  days.forEach(day => {
    const key = format(day, 'yyyy-MM-dd')
    dailyMap.set(key, { date: key, income: 0, expense: 0, balance: 0 })
  })

  txList.forEach(t => {
    const key = t.transaction_date
    const entry = dailyMap.get(key)
    if (entry) {
      if (t.type === 'income') entry.income += Number(t.amount)
      else entry.expense += Number(t.amount)
      entry.balance = entry.income - entry.expense
    }
  })

  const dailyBalances = Array.from(dailyMap.values())

  // Recent transactions (last 5)
  const recentTransactions = txList.slice(-5).reverse()

  return NextResponse.json({
    summary,
    categorySummaries,
    dailyBalances,
    recentTransactions,
  })
}
