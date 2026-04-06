import { useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { monthlyData } from '../data/mockData'
import { Skeleton } from './Skeleton'

export default function Insights() {
  const { transactions, isLoading } = useApp()

  const insights = useMemo(() => {
    const expenses = transactions.filter(t => t.type === 'expense')
    const incomes = transactions.filter(t => t.type === 'income')

    const categoryTotals = expenses.reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount
      return acc
    }, {} as Record<string, number>)

    const topCategory = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0]
    const totalExpense = expenses.reduce((sum, t) => sum + t.amount, 0)
    const totalIncome = incomes.reduce((sum, t) => sum + t.amount, 0)
    const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0
    const avgTransaction = expenses.length > 0 ? totalExpense / expenses.length : 0

    const currentMonth = monthlyData[monthlyData.length - 1]
    const prevMonth = monthlyData[monthlyData.length - 2]
    const monthlyChange = prevMonth
      ? ((currentMonth.expense - prevMonth.expense) / prevMonth.expense) * 100
      : 0

    return {
      topCategory: topCategory ? { name: topCategory[0], amount: topCategory[1] } : null,
      savingsRate,
      avgTransaction,
      monthlyChange,
      expenseCount: expenses.length,
    }
  }, [transactions])

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount)
  }

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 sm:p-6">
        <Skeleton className="h-5 w-40 mb-5" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="p-4 rounded-xl border border-gray-200">
              <Skeleton className="h-3 w-20 mb-3" />
              <Skeleton className="h-7 w-20 mb-2" />
              <Skeleton className="h-3 w-28" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  const insightCards = [
    {
      title: 'Top Category',
      value: insights.topCategory?.name || 'N/A',
      subtext: insights.topCategory ? formatCurrency(insights.topCategory.amount) : 'No data',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
        </svg>
      ),
      color: 'text-amber-600',
      bgColor: 'bg-amber-50',
      iconBg: 'bg-amber-100',
    },
    {
      title: 'Savings Rate',
      value: `${insights.savingsRate.toFixed(1)}%`,
      subtext: 'of income saved',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: insights.savingsRate >= 20 ? 'text-emerald-600' : 'text-red-600',
      bgColor: insights.savingsRate >= 20 ? 'bg-emerald-50' : 'bg-red-50',
      iconBg: insights.savingsRate >= 20 ? 'bg-emerald-100' : 'bg-red-100',
    },
    {
      title: 'Monthly Trend',
      value: `${insights.monthlyChange > 0 ? '+' : ''}${insights.monthlyChange.toFixed(1)}%`,
      subtext: 'vs last month',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
        </svg>
      ),
      color: insights.monthlyChange <= 0 ? 'text-emerald-600' : 'text-red-600',
      bgColor: insights.monthlyChange <= 0 ? 'bg-emerald-50' : 'bg-red-50',
      iconBg: insights.monthlyChange <= 0 ? 'bg-emerald-100' : 'bg-red-100',
    },
    {
      title: 'Avg Expense',
      value: formatCurrency(insights.avgTransaction),
      subtext: `${insights.expenseCount} transactions`,
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
      ),
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
      iconBg: 'bg-indigo-100',
    },
  ]

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 sm:p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-base font-semibold text-gray-900">Financial Insights</h3>
          <p className="text-xs text-gray-500 mt-0.5">Key metrics at a glance</p>
        </div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {insightCards.map((card) => (
          <div
            key={card.title}
            className={`p-4 rounded-xl border border-gray-100 ${card.bgColor} transition-all hover:shadow-md`}
          >
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-medium text-gray-500">{card.title}</p>
              <div className={`w-8 h-8 rounded-lg ${card.iconBg} flex items-center justify-center ${card.color}`}>
                {card.icon}
              </div>
            </div>
            <p className={`text-xl font-bold ${card.color}`}>{card.value}</p>
            <p className="text-[11px] text-gray-500 mt-1">{card.subtext}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
