// =============================================
// Expense Tracker - TypeScript Types
// =============================================

export type TransactionType = 'income' | 'expense'

export type Currency = 'VND' | 'USD' | 'EUR'

// =============================================
// Database Models
// =============================================

export interface Profile {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  currency: Currency
  created_at: string
  updated_at: string
}

export interface Category {
  id: string
  user_id: string
  name: string
  type: TransactionType
  color: string
  icon: string
  is_default: boolean
  created_at: string
  updated_at: string
}

export interface Transaction {
  id: string
  user_id: string
  category_id: string | null
  type: TransactionType
  amount: number
  description: string | null
  note: string | null
  transaction_date: string
  created_at: string
  updated_at: string
  category?: Category
}

// =============================================
// API Request/Response types
// =============================================

export interface CreateTransactionInput {
  type: TransactionType
  amount: number
  description?: string
  note?: string
  transaction_date: string
  category_id?: string
}

export interface UpdateTransactionInput extends Partial<CreateTransactionInput> {
  id: string
}

export interface CreateCategoryInput {
  name: string
  type: TransactionType
  color: string
  icon: string
}

export interface UpdateCategoryInput extends Partial<CreateCategoryInput> {
  id: string
}

// =============================================
// Dashboard / Summary types
// =============================================

export interface MonthlySummary {
  total_income: number
  total_expense: number
  net_balance: number
}

export interface CategorySummary {
  category_id: string
  category_name: string
  category_color: string
  category_icon: string
  type: TransactionType
  total: number
  count: number
  percentage: number
}

export interface DailyBalance {
  date: string
  income: number
  expense: number
  balance: number
}

export interface DashboardData {
  summary: MonthlySummary
  categorySummaries: CategorySummary[]
  dailyBalances: DailyBalance[]
  recentTransactions: Transaction[]
}

// =============================================
// Filter & Search types
// =============================================

export interface TransactionFilters {
  type?: TransactionType | 'all'
  category_id?: string
  date_from?: string
  date_to?: string
  search?: string
  sort_by?: 'transaction_date' | 'amount' | 'created_at'
  sort_order?: 'asc' | 'desc'
  page?: number
  per_page?: number
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  per_page: number
  total_pages: number
}

// =============================================
// UI State types
// =============================================

export type DateRange = 'day' | 'week' | 'month' | 'year' | 'custom'

export interface DateRangeFilter {
  range: DateRange
  from: string
  to: string
}
