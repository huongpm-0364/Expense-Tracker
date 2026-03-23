'use client'

import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { vi } from 'date-fns/locale'
import {
  TrendingUp, TrendingDown, Wallet, ChevronLeft, ChevronRight,
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { formatCurrency, formatDate } from '@/lib/utils'
import type { DashboardData } from '@/types'

export default function DashboardPage() {
  const [year, setYear] = useState(new Date().getFullYear())
  const [month, setMonth] = useState(new Date().getMonth() + 1)
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true)
      try {
        const res = await fetch(`/api/dashboard?year=${year}&month=${month}`)
        if (res.ok) {
          const json = await res.json()
          setData(json)
        }
      } finally {
        setLoading(false)
      }
    }
    fetchDashboard()
  }, [year, month])

  const handlePrevMonth = () => {
    if (month === 1) { setMonth(12); setYear(y => y - 1) }
    else setMonth(m => m - 1)
  }

  const handleNextMonth = () => {
    if (month === 12) { setMonth(1); setYear(y => y + 1) }
    else setMonth(m => m + 1)
  }

  const monthLabel = format(new Date(year, month - 1), 'MMMM yyyy', { locale: vi })

  const summaryCards = [
    {
      title: 'Thu nhập',
      value: data?.summary.total_income || 0,
      icon: TrendingUp,
      color: 'text-green-600',
      bg: 'bg-green-50',
      border: 'border-green-100',
    },
    {
      title: 'Chi tiêu',
      value: data?.summary.total_expense || 0,
      icon: TrendingDown,
      color: 'text-red-600',
      bg: 'bg-red-50',
      border: 'border-red-100',
    },
    {
      title: 'Số dư',
      value: data?.summary.net_balance || 0,
      icon: Wallet,
      color: (data?.summary.net_balance || 0) >= 0 ? 'text-indigo-600' : 'text-red-600',
      bg: 'bg-indigo-50',
      border: 'border-indigo-100',
    },
  ]

  const COLORS = ['#6366f1', '#22c55e', '#f97316', '#ef4444', '#a855f7', '#ec4899', '#06b6d4', '#8b5cf6']

  return (
    <div className="p-4 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">Tổng quan tài chính của bạn</p>
        </div>
        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2">
          <button onClick={handlePrevMonth} className="p-1 rounded hover:bg-gray-100 transition-colors">
            <ChevronLeft className="w-4 h-4 text-gray-600" />
          </button>
          <span className="text-sm font-medium text-gray-900 min-w-[130px] text-center capitalize">
            {monthLabel}
          </span>
          <button onClick={handleNextMonth} className="p-1 rounded hover:bg-gray-100 transition-colors">
            <ChevronRight className="w-4 h-4 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {summaryCards.map(card => (
          <Card key={card.title} className={`border ${card.border}`}>
            <CardContent className="flex items-center gap-4 py-5">
              <div className={`w-12 h-12 rounded-xl ${card.bg} flex items-center justify-center flex-shrink-0`}>
                <card.icon className={`w-6 h-6 ${card.color}`} />
              </div>
              <div>
                <p className="text-xs text-gray-500 font-medium">{card.title}</p>
                {loading ? (
                  <div className="h-6 w-28 bg-gray-200 rounded animate-pulse mt-1" />
                ) : (
                  <p className={`text-xl font-bold ${card.color}`}>
                    {formatCurrency(card.value)}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bar chart - daily balances */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Thu/Chi theo ngày</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="h-64 bg-gray-100 rounded animate-pulse" />
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={data?.dailyBalances || []} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={d => format(new Date(d), 'dd')}
                    tick={{ fontSize: 11 }}
                  />
                  <YAxis
                    tickFormatter={v => `${(v / 1000000).toFixed(0)}M`}
                    tick={{ fontSize: 11 }}
                  />
                  <Tooltip
                    formatter={(value) => formatCurrency(Number(value))}
                    labelFormatter={label => formatDate(String(label), 'dd/MM/yyyy')}
                  />
                  <Bar dataKey="income" name="Thu nhập" fill="#22c55e" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="expense" name="Chi tiêu" fill="#ef4444" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Pie chart - expense by category */}
        <Card>
          <CardHeader>
            <CardTitle>Chi tiêu theo danh mục</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="h-64 bg-gray-100 rounded animate-pulse" />
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={data?.categorySummaries.filter(c => c.type === 'expense') || []}
                    cx="50%"
                    cy="45%"
                    innerRadius={55}
                    outerRadius={85}
                    dataKey="total"
                    nameKey="category_name"
                  >
                    {(data?.categorySummaries.filter(c => c.type === 'expense') || []).map((entry, index) => (
                      <Cell key={entry.category_id} fill={entry.category_color || COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  <Legend
                    formatter={(value) => <span className="text-xs text-gray-600">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent transactions */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Giao dịch gần đây</CardTitle>
            <a href="/transactions" className="text-xs text-indigo-600 hover:underline font-medium">
              Xem tất cả →
            </a>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="divide-y divide-gray-50">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="px-6 py-3 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gray-200 animate-pulse" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3 w-40 bg-gray-200 rounded animate-pulse" />
                    <div className="h-2.5 w-24 bg-gray-100 rounded animate-pulse" />
                  </div>
                  <div className="h-4 w-20 bg-gray-200 rounded animate-pulse" />
                </div>
              ))}
            </div>
          ) : data?.recentTransactions.length === 0 ? (
            <div className="px-6 py-12 text-center text-gray-400 text-sm">
              Chưa có giao dịch nào trong tháng này
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {data?.recentTransactions.map(tx => (
                <div key={tx.id} className="px-6 py-3.5 flex items-center gap-3 hover:bg-gray-50 transition-colors">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-sm flex-shrink-0"
                    style={{ backgroundColor: (tx.category?.color || '#6366f1') + '20' }}
                  >
                    <span>{tx.type === 'income' ? '↑' : '↓'}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {tx.description || tx.category?.name || 'Không có mô tả'}
                    </p>
                    <p className="text-xs text-gray-400">
                      {tx.category?.name} · {formatDate(tx.transaction_date)}
                    </p>
                  </div>
                  <p className={`text-sm font-semibold flex-shrink-0 ${tx.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                    {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
