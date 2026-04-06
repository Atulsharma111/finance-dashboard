import { useMemo, useState, useEffect } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  Cell,
  ReferenceLine,
} from 'recharts'
import { useApp } from '../context/AppContext'
import { monthlyData } from '../data/mockData'
import { ChartSkeleton } from './Skeleton'
import { Transaction } from '../types'

type FilterType = 'all-expenses' | 'all-incomes' | 'largest-expense' | 'largest-income' | null

export default function Analytics() {
  const { transactions, isLoading } = useApp()
  const [selectedFilter, setSelectedFilter] = useState<FilterType>(null)
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([])
  const [modalTitle, setModalTitle] = useState('')

  // Body scroll lock when modal is open
  useEffect(() => {
    if (selectedFilter) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [selectedFilter])

  const analytics = useMemo(() => {
    const expenses = transactions.filter(t => t.type === 'expense')
    const incomes = transactions.filter(t => t.type === 'income')

    const categoryData = expenses.reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount
      return acc
    }, {} as Record<string, number>)

    const categoryChartData = Object.entries(categoryData)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6)

    const dailyData = transactions.reduce((acc, t) => {
      const day = new Date(t.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
      if (!acc[day]) acc[day] = { day, income: 0, expense: 0 }
      if (t.type === 'income') acc[day].income += t.amount
      else acc[day].expense += t.amount
      return acc
    }, {} as Record<string, { day: string; income: number; expense: number }>)

    const dailyChartData = Object.values(dailyData).slice(-7)

    const totalExpense = expenses.reduce((sum, t) => sum + t.amount, 0)
    const totalIncome = incomes.reduce((sum, t) => sum + t.amount, 0)
    const avgExpense = expenses.length > 0 ? totalExpense / expenses.length : 0
    const avgIncome = incomes.length > 0 ? totalIncome / incomes.length : 0
    const largestExpense = expenses.length > 0 ? Math.max(...expenses.map(t => t.amount)) : 0
    const largestIncome = incomes.length > 0 ? Math.max(...incomes.map(t => t.amount)) : 0

    return {
      categoryChartData,
      dailyChartData,
      totalExpense,
      totalIncome,
      avgExpense,
      avgIncome,
      largestExpense,
      largestIncome,
      expenseCount: expenses.length,
      incomeCount: incomes.length,
    }
  }, [transactions])

  const waterfallData = useMemo(() => {
    const data: { name: string; value: number; start: number; end: number; isTotal?: boolean; isPositive?: boolean }[] = []
    let runningTotal = 0

    const totalIncome = analytics.totalIncome
    data.push({
      name: 'Income',
      value: totalIncome,
      start: 0,
      end: totalIncome,
      isPositive: true,
    })
    runningTotal = totalIncome

    const expensesByCategory = transactions
      .filter(t => t.type === 'expense')
      .reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount
        return acc
      }, {} as Record<string, number>)

    const sortedExpenses = Object.entries(expensesByCategory)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)

    sortedExpenses.forEach(([category, amount]) => {
      data.push({
        name: category,
        value: amount,
        start: runningTotal,
        end: runningTotal - amount,
        isPositive: false,
      })
      runningTotal -= amount
    })

    data.push({
      name: 'Balance',
      value: runningTotal,
      start: 0,
      end: runningTotal,
      isTotal: true,
      isPositive: runningTotal >= 0,
    })

    return data
  }, [transactions, analytics.totalIncome])

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const gridColor = '#E5E7EB'
  const textColor = '#6B7280'

  const handleCardClick = (filterType: FilterType) => {
    const expenses = transactions.filter(t => t.type === 'expense')
    const incomes = transactions.filter(t => t.type === 'income')

    switch (filterType) {
      case 'all-expenses':
        setFilteredTransactions(expenses.sort((a, b) => b.amount - a.amount))
        setModalTitle('All Expenses')
        break
      case 'all-incomes':
        setFilteredTransactions(incomes.sort((a, b) => b.amount - a.amount))
        setModalTitle('All Income')
        break
      case 'largest-expense':
        const largestExp = expenses.reduce((max, t) => t.amount > max.amount ? t : max, expenses[0])
        setFilteredTransactions(largestExp ? [largestExp] : [])
        setModalTitle('Largest Expense')
        break
      case 'largest-income':
        const largestInc = incomes.reduce((max, t) => t.amount > max.amount ? t : max, incomes[0])
        setFilteredTransactions(largestInc ? [largestInc] : [])
        setModalTitle('Largest Income')
        break
    }
    setSelectedFilter(filterType)
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white  rounded-2xl p-5 border border-gray-200 ">
              <div className="h-4 w-20 bg-gray-200  rounded animate-pulse mb-3" />
              <div className="h-7 w-28 bg-gray-200  rounded animate-pulse" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <ChartSkeleton />
          <ChartSkeleton />
        </div>
      </div>
    )
  }

  const savingsData = monthlyData.map(m => ({
    month: m.month,
    savings: m.income - m.expense,
  }))

  const stats = [
    { label: 'Avg. Expense', value: formatCurrency(analytics.avgExpense), subtext: `${analytics.expenseCount} transactions`, color: 'text-red-600', bgColor: 'bg-red-50', iconBg: 'bg-red-100', filter: 'all-expenses' as FilterType },
    { label: 'Avg. Income', value: formatCurrency(analytics.avgIncome), subtext: `${analytics.incomeCount} transactions`, color: 'text-emerald-600', bgColor: 'bg-emerald-50', iconBg: 'bg-emerald-100', filter: 'all-incomes' as FilterType },
    { label: 'Largest Expense', value: formatCurrency(analytics.largestExpense), subtext: 'Single transaction', color: 'text-amber-600', bgColor: 'bg-amber-50', iconBg: 'bg-amber-100', filter: 'largest-expense' as FilterType },
    { label: 'Largest Income', value: formatCurrency(analytics.largestIncome), subtext: 'Single transaction', color: 'text-indigo-600', bgColor: 'bg-indigo-50', iconBg: 'bg-indigo-100', filter: 'largest-income' as FilterType },
  ]

  const icons = [
    <svg key="expense" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" /></svg>,
    <svg key="income" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>,
    <svg key="large-expense" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
    <svg key="large-income" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
  ]

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <div
            key={stat.label}
            onClick={() => handleCardClick(stat.filter)}
            className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow-lg hover:scale-[1.02] transition-all cursor-pointer"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 mb-1">{stat.label}</p>
                <p className={`text-xl font-bold ${stat.color}`}>{stat.value}</p>
                <p className="text-[11px] text-gray-500 mt-1">{stat.subtext}</p>
              </div>
              <div className={`w-10 h-10 rounded-xl ${stat.iconBg} flex items-center justify-center ${stat.color}`}>
                {icons[index]}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Spending by Category */}
        <div className="bg-white  rounded-2xl p-6 border border-gray-200  shadow-sm">
          <h3 className="text-base font-semibold text-gray-900  mb-5">Spending by Category</h3>
          {analytics.categoryChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={analytics.categoryChartData} layout="vertical" barSize={20}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={true} vertical={false} />
                <XAxis type="number" tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}K`} stroke={textColor} fontSize={11} tickLine={false} axisLine={false} />
                <YAxis type="category" dataKey="name" stroke={textColor} fontSize={11} tickLine={false} axisLine={false} width={80} />
                <Tooltip
                  cursor={false}
                  formatter={(value: number) => [formatCurrency(value), 'Amount']}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: 'none',
                    borderRadius: '12px',
                    color: '#1F2937',
                    fontSize: '13px',
                    fontWeight: 500,
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    padding: '10px 14px',
                  }}
                />
                <Bar dataKey="value" radius={[0, 6, 6, 0]} animationDuration={800} animationEasing="ease-out">
                  {analytics.categoryChartData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={['#6366F1', '#8B5CF6', '#A855F7', '#C084FC', '#D8B4FE', '#E9D5FF'][index]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[240px] flex items-center justify-center text-gray-500 ">
              <p className="text-sm">No expense data</p>
            </div>
          )}
        </div>

        {/* Monthly Savings Trend */}
        <div className="bg-white  rounded-2xl p-6 border border-gray-200  shadow-sm">
          <h3 className="text-base font-semibold text-gray-900  mb-5">Monthly Savings Trend</h3>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={savingsData}>
              <defs>
                <linearGradient id="savingsGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis dataKey="month" stroke={textColor} fontSize={11} tickLine={false} axisLine={false} />
              <YAxis tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}K`} stroke={textColor} fontSize={11} tickLine={false} axisLine={false} width={50} />
              <Tooltip
                cursor={false}
                formatter={(value: number) => [formatCurrency(value), 'Savings']}
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  border: 'none',
                  borderRadius: '12px',
                  color: '#1F2937',
                  fontSize: '13px',
                  fontWeight: 500,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                  padding: '10px 14px',
                }}
              />
              <Area
                type="monotone"
                dataKey="savings"
                stroke="#10B981"
                strokeWidth={2.5}
                fill="url(#savingsGradient)"
                animationDuration={800}
                animationEasing="ease-out"
                dot={{ r: 4, fill: '#10B981', strokeWidth: 0 }}
                activeDot={{ r: 6, strokeWidth: 2, stroke: '#fff', fill: '#10B981' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Waterfall Chart */}
      <div className="bg-white  rounded-2xl p-6 border border-gray-200  shadow-sm">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-base font-semibold text-gray-900 ">Cash Flow Waterfall</h3>
            <p className="text-xs text-gray-500  mt-0.5">Income to balance breakdown</p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-emerald-500"></span>
              <span className="text-gray-600 ">Income/Positive</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-red-500"></span>
              <span className="text-gray-600 ">Expense</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-indigo-500"></span>
              <span className="text-gray-600 ">Balance</span>
            </span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={waterfallData} barSize={50}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
            <XAxis dataKey="name" stroke={textColor} fontSize={11} tickLine={false} axisLine={false} />
            <YAxis tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}K`} stroke={textColor} fontSize={11} tickLine={false} axisLine={false} width={50} />
            <Tooltip
              cursor={false}
              formatter={(value: number, _name: string, props) => {
                const item = props.payload as { name: string; isPositive: boolean; isTotal: boolean } | undefined
                if (!item) return [formatCurrency(Math.abs(value)), '']
                const label = item.isTotal ? 'Balance' : (item.isPositive ? 'Income' : 'Expense')
                return [formatCurrency(Math.abs(value)), label]
              }}
              contentStyle={{
                backgroundColor: '#FFFFFF',
                border: 'none',
                borderRadius: '12px',
                color: '#1F2937',
                fontSize: '13px',
                fontWeight: 500,
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                padding: '10px 14px',
              }}
            />
            <ReferenceLine y={0} stroke={gridColor} />
            <Bar dataKey="start" stackId="stack" fill="transparent" />
            <Bar dataKey="value" stackId="stack" radius={[4, 4, 0, 0]} animationDuration={800} animationEasing="ease-out">
              {waterfallData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.isTotal ? '#6366F1' : (entry.isPositive ? '#10B981' : '#EF4444')}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Recent Activity */}
      <div className="bg-white  rounded-2xl p-6 border border-gray-200  shadow-sm">
        <h3 className="text-base font-semibold text-gray-900  mb-5">Recent Activity (Last 7 Days)</h3>
        {analytics.dailyChartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={analytics.dailyChartData} barGap={8}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis dataKey="day" stroke={textColor} fontSize={11} tickLine={false} axisLine={false} />
              <YAxis tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}K`} stroke={textColor} fontSize={11} tickLine={false} axisLine={false} width={50} />
              <Tooltip
                cursor={false}
                formatter={(value: number, name: string) => [formatCurrency(value), name === 'income' ? 'Income' : 'Expense']}
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  border: 'none',
                  borderRadius: '12px',
                  color: '#1F2937',
                  fontSize: '13px',
                  fontWeight: 500,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                  padding: '10px 14px',
                }}
              />
              <Bar dataKey="income" fill="#10B981" radius={[6, 6, 0, 0]} name="Income" animationDuration={800} animationEasing="ease-out" />
              <Bar dataKey="expense" fill="#EF4444" radius={[6, 6, 0, 0]} name="Expense" animationDuration={800} animationEasing="ease-out" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-[220px] flex items-center justify-center text-gray-500">
            <p className="text-sm">No recent activity data</p>
          </div>
        )}
      </div>

      {/* Filtered Transactions Modal */}
      {selectedFilter && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-xl max-h-[80vh] flex flex-col">
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{modalTitle}</h3>
                <p className="text-sm text-gray-500 mt-0.5">{filteredTransactions.length} transaction{filteredTransactions.length !== 1 ? 's' : ''}</p>
              </div>
              <button
                onClick={() => setSelectedFilter(null)}
                className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors"
              >
                <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto flex-1">
              {filteredTransactions.length > 0 ? (
                <div className="space-y-3">
                  {filteredTransactions.map((transaction) => (
                    <div
                      key={transaction.id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          transaction.type === 'income' ? 'bg-emerald-100' : 'bg-red-100'
                        }`}>
                          {transaction.type === 'income' ? (
                            <svg className="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11l5-5m0 0l5 5m-5-5v12" />
                            </svg>
                          ) : (
                            <svg className="w-5 h-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 13l-5 5m0 0l-5-5m5 5V6" />
                            </svg>
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{transaction.description}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-xs text-gray-500">
                              {new Date(transaction.date).toLocaleDateString('en-IN', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric'
                              })}
                            </span>
                            <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                            <span className="text-xs px-2 py-0.5 bg-gray-200 text-gray-600 rounded-full">
                              {transaction.category}
                            </span>
                          </div>
                        </div>
                      </div>
                      <span className={`text-sm font-semibold ${
                        transaction.type === 'income' ? 'text-emerald-600' : 'text-red-600'
                      }`}>
                        {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <svg className="w-12 h-12 mx-auto text-gray-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  <p className="text-sm font-medium">No transactions found</p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-gray-200">
              <button
                onClick={() => setSelectedFilter(null)}
                className="w-full px-4 py-2.5 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
