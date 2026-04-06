export type TransactionType = 'income' | 'expense'

export type UserRole = 'viewer' | 'admin'

export interface Transaction {
  id: string
  date: string
  description: string
  amount: number
  category: string
  type: TransactionType
}

export interface MonthlyData {
  month: string
  income: number
  expense: number
  balance: number
}

export interface CategoryData {
  category: string
  amount: number
}

export interface AppState {
  transactions: Transaction[]
  role: UserRole
  searchQuery: string
  filterType: TransactionType | 'all'
}
