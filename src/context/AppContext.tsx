import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'
import { Transaction, UserRole, TransactionType } from '../types'
import { transactions as initialTransactions } from '../data/mockData'

// Storage keys
const STORAGE_KEYS = {
  TRANSACTIONS: 'zorvyn_transactions',
  CURRENT_USER: 'zorvyn_current_user',
  ACTIVE_TAB: 'zorvyn_active_tab',
} as const

interface User {
  id: string
  name: string
  email: string
  role: UserRole
  avatar: string
}

const USERS: User[] = [
  { id: '1', name: 'Kiran Choudhary', email: 'kiran.choudhary@zorvyn.com', role: 'admin', avatar: 'KC' },
  { id: '2', name: 'Atul Sharma', email: 'atul.sharma@zorvyn.com', role: 'viewer', avatar: 'AS' },
]

// Helper functions for localStorage
const getStoredData = <T,>(key: string, fallback: T): T => {
  try {
    const stored = localStorage.getItem(key)
    return stored ? JSON.parse(stored) : fallback
  } catch {
    return fallback
  }
}

const setStoredData = <T,>(key: string, data: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch (error) {
    console.error(`Failed to save to localStorage: ${key}`, error)
  }
}

interface AppContextType {
  transactions: Transaction[]
  currentUser: User
  users: User[]
  isLoading: boolean
  searchQuery: string
  filterType: TransactionType | 'all'
  activeTab: string
  switchUser: (userId: string) => void
  setSearchQuery: (query: string) => void
  setFilterType: (type: TransactionType | 'all') => void
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void
  editTransaction: (id: string, transaction: Omit<Transaction, 'id'>) => void
  deleteTransaction: (id: string) => void
  setActiveTab: (tab: string) => void
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export function AppProvider({ children }: { children: ReactNode }) {
  // Initialize state from localStorage or use defaults
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [currentUser, setCurrentUser] = useState<User>(() => {
    const storedUserId = getStoredData<string>(STORAGE_KEYS.CURRENT_USER, USERS[0].id)
    return USERS.find(u => u.id === storedUserId) || USERS[0]
  })
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState<TransactionType | 'all'>('all')
  const [activeTab, setActiveTabState] = useState<string>(() =>
    getStoredData<string>(STORAGE_KEYS.ACTIVE_TAB, 'overview')
  )

  // Load transactions from localStorage or use initial data
  useEffect(() => {
    const timer = setTimeout(() => {
      const storedTransactions = getStoredData<Transaction[] | null>(STORAGE_KEYS.TRANSACTIONS, null)
      if (storedTransactions && storedTransactions.length > 0) {
        setTransactions(storedTransactions)
      } else {
        setTransactions(initialTransactions)
        setStoredData(STORAGE_KEYS.TRANSACTIONS, initialTransactions)
      }
      setIsLoading(false)
    }, 500)
    return () => clearTimeout(timer)
  }, [])

  // Persist transactions to localStorage when they change
  useEffect(() => {
    if (!isLoading && transactions.length > 0) {
      setStoredData(STORAGE_KEYS.TRANSACTIONS, transactions)
    }
  }, [transactions, isLoading])

  // Custom setActiveTab that also persists to localStorage
  const setActiveTab = useCallback((tab: string) => {
    setActiveTabState(tab)
    setStoredData(STORAGE_KEYS.ACTIVE_TAB, tab)
  }, [])

  const switchUser = useCallback((userId: string) => {
    setIsLoading(true)
    setTimeout(() => {
      const user = USERS.find(u => u.id === userId)
      if (user) {
        setCurrentUser(user)
        setStoredData(STORAGE_KEYS.CURRENT_USER, userId)
      }
      setIsLoading(false)
    }, 300)
  }, [])

  const addTransaction = useCallback((transaction: Omit<Transaction, 'id'>) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    }
    setTransactions(prev => [newTransaction, ...prev])
  }, [])

  const editTransaction = useCallback((id: string, transaction: Omit<Transaction, 'id'>) => {
    setTransactions(prev => prev.map(t => t.id === id ? { ...transaction, id } : t))
  }, [])

  const deleteTransaction = useCallback((id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id))
  }, [])

  return (
    <AppContext.Provider
      value={{
        transactions,
        currentUser,
        users: USERS,
        isLoading,
        searchQuery,
        filterType,
        activeTab,
        switchUser,
        setSearchQuery,
        setFilterType,
        addTransaction,
        editTransaction,
        deleteTransaction,
        setActiveTab,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp must be used within AppProvider')
  }
  return context
}
