import { useMemo, useState } from 'react'
import { useApp } from '../context/AppContext'
import { monthlyData } from '../data/mockData'

interface Insight {
  id: string
  type: 'success' | 'warning' | 'info' | 'tip'
  title: string
  description: string
  action?: string
}

export default function AIInsights() {
  const { transactions } = useApp()
  const [isExpanded, setIsExpanded] = useState(true)

  const insights = useMemo((): Insight[] => {
    const expenses = transactions.filter(t => t.type === 'expense')
    const incomes = transactions.filter(t => t.type === 'income')

    const totalIncome = incomes.reduce((sum, t) => sum + t.amount, 0)
    const totalExpense = expenses.reduce((sum, t) => sum + t.amount, 0)
    const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0

    // Category analysis
    const categoryTotals = expenses.reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount
      return acc
    }, {} as Record<string, number>)

    const sortedCategories = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])
    const topCategory = sortedCategories[0]
    const topCategoryPercentage = topCategory ? (topCategory[1] / totalExpense) * 100 : 0

    // Monthly trends
    const currentMonth = monthlyData[monthlyData.length - 1]
    const prevMonth = monthlyData[monthlyData.length - 2]
    const monthlyExpenseChange = prevMonth
      ? ((currentMonth.expense - prevMonth.expense) / prevMonth.expense) * 100
      : 0

    // Average calculations
    const avgExpense = expenses.length > 0 ? totalExpense / expenses.length : 0
    const highValueTransactions = expenses.filter(t => t.amount > avgExpense * 2).length

    // Generate insights
    const generatedInsights: Insight[] = []

    // Savings rate analysis
    if (savingsRate >= 30) {
      generatedInsights.push({
        id: '1',
        type: 'success',
        title: 'Excellent Savings Rate!',
        description: `You're saving ${savingsRate.toFixed(1)}% of your income. This is above the recommended 20%. Keep up the great work!`,
        action: 'Consider investing surplus in mutual funds or FDs',
      })
    } else if (savingsRate >= 20) {
      generatedInsights.push({
        id: '1',
        type: 'info',
        title: 'Good Savings Rate',
        description: `Your savings rate is ${savingsRate.toFixed(1)}%. You're meeting the recommended target of 20%.`,
        action: 'Try to increase it to 30% for faster wealth building',
      })
    } else if (savingsRate >= 10) {
      generatedInsights.push({
        id: '1',
        type: 'warning',
        title: 'Savings Rate Needs Attention',
        description: `Your savings rate is ${savingsRate.toFixed(1)}%, below the recommended 20%. Review your expenses.`,
        action: 'Identify 2-3 areas where you can cut back',
      })
    } else {
      generatedInsights.push({
        id: '1',
        type: 'warning',
        title: 'Low Savings Alert',
        description: `Your savings rate is only ${savingsRate.toFixed(1)}%. This could impact your financial security.`,
        action: 'Create a strict budget and track daily expenses',
      })
    }

    // Top spending category
    if (topCategory && topCategoryPercentage > 40) {
      generatedInsights.push({
        id: '2',
        type: 'warning',
        title: `High ${topCategory[0]} Spending`,
        description: `${topCategory[0]} accounts for ${topCategoryPercentage.toFixed(1)}% of your expenses. Consider reviewing this category.`,
        action: `Set a monthly budget limit for ${topCategory[0]}`,
      })
    } else if (topCategory) {
      generatedInsights.push({
        id: '2',
        type: 'info',
        title: 'Spending Distribution',
        description: `Your top spending category is ${topCategory[0]} at ${topCategoryPercentage.toFixed(1)}% of expenses.`,
      })
    }

    // Monthly trend analysis
    if (monthlyExpenseChange > 15) {
      generatedInsights.push({
        id: '3',
        type: 'warning',
        title: 'Expense Increase Detected',
        description: `Your expenses increased by ${monthlyExpenseChange.toFixed(1)}% compared to last month. Review recent spending.`,
        action: 'Compare this month\'s transactions with last month',
      })
    } else if (monthlyExpenseChange < -10) {
      generatedInsights.push({
        id: '3',
        type: 'success',
        title: 'Great Cost Reduction!',
        description: `You reduced expenses by ${Math.abs(monthlyExpenseChange).toFixed(1)}% this month. Excellent financial discipline!`,
      })
    }

    // High-value transactions
    if (highValueTransactions > 3) {
      generatedInsights.push({
        id: '4',
        type: 'tip',
        title: 'Multiple Large Transactions',
        description: `You have ${highValueTransactions} transactions that are more than double your average expense.`,
        action: 'Review if these are necessary or can be planned better',
      })
    }

    // Yearly projection
    const projectedYearlySavings = (totalIncome - totalExpense) * 12
    if (projectedYearlySavings > 0) {
      generatedInsights.push({
        id: '5',
        type: 'info',
        title: 'Yearly Savings Projection',
        description: `At current rate, you could save approximately ₹${(projectedYearlySavings / 100000).toFixed(1)}L this year.`,
        action: 'Consider SIP investments for long-term growth',
      })
    }

    // Emergency fund suggestion
    const monthlyExpense = totalExpense
    const recommendedEmergencyFund = monthlyExpense * 6
    generatedInsights.push({
      id: '6',
      type: 'tip',
      title: 'Emergency Fund Tip',
      description: `Based on your expenses, maintain at least ₹${(recommendedEmergencyFund / 1000).toFixed(0)}K as emergency fund (6 months of expenses).`,
    })

    return generatedInsights
  }, [transactions])

  const getInsightIcon = (type: Insight['type']) => {
    switch (type) {
      case 'success':
        return (
          <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
            <svg className="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        )
      case 'warning':
        return (
          <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
            <svg className="w-5 h-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
        )
      case 'info':
        return (
          <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
            <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        )
      case 'tip':
        return (
          <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
            <svg className="w-5 h-5 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
        )
    }
  }

  return (
    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl border border-indigo-200/50 overflow-hidden">
      {/* Header */}
      <div
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-white/50 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <div>
            <h3 className="text-base font-semibold text-gray-900">AI Financial Advisor</h3>
            <p className="text-xs text-gray-500">{insights.length} personalized insights</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 bg-indigo-100 text-indigo-700 text-xs font-semibold rounded-lg">
            AI Powered
          </span>
          <svg
            className={`w-5 h-5 text-gray-500 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {/* Insights List */}
      {isExpanded && (
        <div className="px-4 pb-4 space-y-3">
          {insights.map((insight) => (
            <div
              key={insight.id}
              className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex gap-4">
                {getInsightIcon(insight.type)}
                <div className="flex-1">
                  <h4 className="text-sm font-semibold text-gray-900 mb-1">{insight.title}</h4>
                  <p className="text-sm text-gray-600 leading-relaxed">{insight.description}</p>
                  {insight.action && (
                    <div className="mt-3 flex items-center gap-2">
                      <svg className="w-4 h-4 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                      <span className="text-xs font-medium text-indigo-600">{insight.action}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
