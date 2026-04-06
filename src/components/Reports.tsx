import { useMemo, useState } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Sector,
} from 'recharts'
import { useApp } from '../context/AppContext'
import { monthlyData } from '../data/mockData'

const COLORS = ['#4CAF50', '#8BC34A', '#9E9E9E', '#FFC107', '#B71C1C', '#607D8B', '#3F51B5', '#E91E63']

// Active shape renderer for highlighted section
const renderActiveShape = (props: any) => {
  const {
    cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill,
  } = props

  return (
    <g>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius + 10}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.2))', transition: 'all 0.3s ease' }}
      />
    </g>
  )
}

export default function Reports() {
  const { transactions } = useApp()
  const [selectedPeriod, setSelectedPeriod] = useState<'monthly' | 'yearly'>('monthly')
  const [isExporting, setIsExporting] = useState(false)
  const [activePieIndex, setActivePieIndex] = useState<number | null>(null)

  const exportToCSV = () => {
    setIsExporting(true)

    // Prepare data based on selected period
    let csvContent = ''

    if (selectedPeriod === 'monthly') {
      // Export monthly comparison data
      csvContent = 'Month,Income,Expense,Savings,Savings Rate (%)\n'
      monthlyData.forEach(m => {
        const savings = m.income - m.expense
        const savingsRate = ((savings / m.income) * 100).toFixed(1)
        csvContent += `${m.month},${m.income},${m.expense},${savings},${savingsRate}\n`
      })
    } else {
      // Export transaction data
      csvContent = 'Date,Description,Category,Type,Amount\n'
      transactions.forEach(t => {
        csvContent += `${t.date},"${t.description}",${t.category},${t.type},${t.amount}\n`
      })
    }

    // Create and download file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `zorvyn_${selectedPeriod}_report_${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    setTimeout(() => setIsExporting(false), 1000)
  }

  const reportData = useMemo(() => {
    const expenses = transactions.filter(t => t.type === 'expense')
    const incomes = transactions.filter(t => t.type === 'income')

    const totalIncome = incomes.reduce((sum, t) => sum + t.amount, 0)
    const totalExpense = expenses.reduce((sum, t) => sum + t.amount, 0)
    const netSavings = totalIncome - totalExpense
    const savingsRate = totalIncome > 0 ? (netSavings / totalIncome) * 100 : 0

    // Category breakdown
    const categoryBreakdown = expenses.reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount
      return acc
    }, {} as Record<string, number>)

    const categoryData = Object.entries(categoryBreakdown)
      .map(([name, value]) => ({ name, value, percentage: (value / totalExpense) * 100 }))
      .sort((a, b) => b.value - a.value)

    // Monthly comparison
    const monthlyComparison = monthlyData.map((m, index) => ({
      ...m,
      savings: m.income - m.expense,
      savingsRate: ((m.income - m.expense) / m.income) * 100,
      growthRate: index > 0
        ? ((m.income - monthlyData[index - 1].income) / monthlyData[index - 1].income) * 100
        : 0,
    }))

    // Yearly totals
    const yearlyTotals = {
      income: monthlyData.reduce((sum, m) => sum + m.income, 0),
      expense: monthlyData.reduce((sum, m) => sum + m.expense, 0),
      savings: monthlyData.reduce((sum, m) => sum + (m.income - m.expense), 0),
    }

    // Top expenses
    const topExpenses = [...expenses]
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5)

    // Average monthly
    const avgMonthlyIncome = yearlyTotals.income / monthlyData.length
    const avgMonthlyExpense = yearlyTotals.expense / monthlyData.length

    return {
      totalIncome,
      totalExpense,
      netSavings,
      savingsRate,
      categoryData,
      monthlyComparison,
      yearlyTotals,
      topExpenses,
      avgMonthlyIncome,
      avgMonthlyExpense,
      transactionCount: transactions.length,
      expenseCount: expenses.length,
      incomeCount: incomes.length,
    }
  }, [transactions])

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const gridColor = '#E5E7EB'
  const textColor = '#6B7280'

  // Get data based on selected period
  const displayData = selectedPeriod === 'yearly'
    ? {
        income: reportData.yearlyTotals.income,
        expense: reportData.yearlyTotals.expense,
        savings: reportData.yearlyTotals.savings,
        savingsRate: (reportData.yearlyTotals.savings / reportData.yearlyTotals.income) * 100,
      }
    : {
        income: reportData.totalIncome,
        expense: reportData.totalExpense,
        savings: reportData.netSavings,
        savingsRate: reportData.savingsRate,
      }

  const periodLabel = selectedPeriod === 'yearly' ? 'Yearly' : 'Current Month'

  const summaryCards = [
    { label: `${periodLabel} Income`, value: formatCurrency(displayData.income), color: 'text-emerald-600', bgColor: 'bg-emerald-50', borderColor: 'border-emerald-200' },
    { label: `${periodLabel} Expenses`, value: formatCurrency(displayData.expense), color: 'text-red-600', bgColor: 'bg-red-50', borderColor: 'border-red-200' },
    { label: `${periodLabel} Savings`, value: formatCurrency(displayData.savings), color: 'text-indigo-600', bgColor: 'bg-indigo-50', borderColor: 'border-indigo-200' },
    { label: 'Savings Rate', value: `${displayData.savingsRate.toFixed(1)}%`, color: 'text-amber-600', bgColor: 'bg-amber-50', borderColor: 'border-amber-200' },
  ]

  return (
    <div className="space-y-6">
      {/* Period Selector */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 bg-white rounded-xl p-1.5 border border-gray-200">
          <button
            onClick={() => setSelectedPeriod('monthly')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              selectedPeriod === 'monthly'
                ? 'bg-indigo-600 text-white shadow-lg'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setSelectedPeriod('yearly')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              selectedPeriod === 'yearly'
                ? 'bg-indigo-600 text-white shadow-lg'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Yearly
          </button>
        </div>
        <button
          onClick={exportToCSV}
          disabled={isExporting}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isExporting ? (
            <>
              <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Exporting...
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Export Report
            </>
          )}
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((card) => (
          <div key={card.label} className={`${card.bgColor} rounded-2xl p-5 border ${card.borderColor}`}>
            <p className="text-xs font-medium text-gray-500 mb-1">{card.label}</p>
            <p className={`text-2xl font-bold ${card.color}`}>{card.value}</p>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Income vs Expense Trend */}
        <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
          <h3 className="text-base font-semibold text-gray-900 mb-5">Income vs Expense Trend</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={reportData.monthlyComparison}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis dataKey="month" stroke={textColor} fontSize={11} tickLine={false} axisLine={false} />
              <YAxis tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}K`} stroke={textColor} fontSize={11} tickLine={false} axisLine={false} width={50} />
              <Tooltip
                cursor={false}
                formatter={(value: number) => [formatCurrency(value), '']}
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '13px',
                  fontWeight: 500,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                  padding: '10px 14px',
                }}
              />
              <Line type="monotone" dataKey="income" stroke="#10B981" strokeWidth={2.5} dot={{ r: 4, fill: '#10B981' }} activeDot={{ r: 6, strokeWidth: 2, stroke: '#fff' }} name="Income" animationDuration={800} animationEasing="ease-out" />
              <Line type="monotone" dataKey="expense" stroke="#EF4444" strokeWidth={2.5} dot={{ r: 4, fill: '#EF4444' }} activeDot={{ r: 6, strokeWidth: 2, stroke: '#fff' }} name="Expense" animationDuration={800} animationEasing="ease-out" />
              <Line type="monotone" dataKey="savings" stroke="#6366F1" strokeWidth={2.5} dot={{ r: 4, fill: '#6366F1' }} activeDot={{ r: 6, strokeWidth: 2, stroke: '#fff' }} name="Savings" animationDuration={800} animationEasing="ease-out" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Category Distribution */}
        <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
          <div className="mb-2">
            <h3 className="text-base font-semibold text-gray-900">Expense Distribution</h3>
            <p className="text-sm text-gray-500 mt-0.5">Distribution of your spending</p>
          </div>
          {reportData.categoryData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={reportData.categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={0}
                    outerRadius={85}
                    dataKey="value"
                    nameKey="name"
                    animationBegin={0}
                    animationDuration={1000}
                    animationEasing="ease-out"
                    stroke="none"
                    activeIndex={activePieIndex !== null ? activePieIndex : undefined}
                    activeShape={renderActiveShape}
                  >
                    {reportData.categoryData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number, name: string) => {
                      const total = reportData.categoryData.reduce((sum, item) => sum + item.value, 0)
                      const percent = ((value / total) * 100).toFixed(1)
                      return [`${formatCurrency(value)} (${percent}%)`, name]
                    }}
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: 'none',
                      borderRadius: '12px',
                      fontSize: '13px',
                      fontWeight: 500,
                      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                      padding: '12px 16px',
                    }}
                    itemStyle={{ color: '#374151' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              {/* Legend below pie chart */}
              <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 mt-3">
                {reportData.categoryData.map((item, index) => (
                  <div
                    key={item.name}
                    onMouseEnter={() => setActivePieIndex(index)}
                    onMouseLeave={() => setActivePieIndex(null)}
                    className={`flex items-center gap-2 px-2 py-1 rounded-lg transition-all duration-300 cursor-pointer hover:bg-gray-100 ${
                      activePieIndex === index ? 'bg-gray-100' : ''
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full flex-shrink-0 transition-transform duration-300"
                      style={{
                        backgroundColor: COLORS[index % COLORS.length],
                        transform: activePieIndex === index ? 'scale(1.3)' : 'scale(1)'
                      }}
                    />
                    <span className={`text-sm transition-all duration-300 ${
                      activePieIndex === index ? 'font-semibold text-gray-900' : 'text-gray-600'
                    }`}>
                      {item.name}
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-[220px] flex items-center justify-center text-gray-500">
              <p className="text-sm font-medium">No expense data</p>
            </div>
          )}
        </div>
      </div>

      {/* Savings Rate Trend */}
      <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-base font-semibold text-gray-900">Monthly Savings Rate</h3>
            <p className="text-xs text-gray-500 mt-0.5">Percentage of income saved each month</p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
              <span className="text-gray-600">≥20% (Good)</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-amber-500"></span>
              <span className="text-gray-600">10-20%</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-red-500"></span>
              <span className="text-gray-600">&lt;10%</span>
            </span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={reportData.monthlyComparison} barCategoryGap="20%">
            <defs>
              <linearGradient id="greenGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10B981" stopOpacity={1} />
                <stop offset="100%" stopColor="#059669" stopOpacity={1} />
              </linearGradient>
              <linearGradient id="amberGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F59E0B" stopOpacity={1} />
                <stop offset="100%" stopColor="#D97706" stopOpacity={1} />
              </linearGradient>
              <linearGradient id="redGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#EF4444" stopOpacity={1} />
                <stop offset="100%" stopColor="#DC2626" stopOpacity={1} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
            <XAxis dataKey="month" stroke={textColor} fontSize={12} tickLine={false} axisLine={false} dy={10} />
            <YAxis tickFormatter={(v) => `${v.toFixed(0)}%`} stroke={textColor} fontSize={11} tickLine={false} axisLine={false} width={45} />
            <Tooltip
              cursor={false}
              formatter={(value: number) => [`${value.toFixed(1)}%`, 'Savings Rate']}
              contentStyle={{
                backgroundColor: '#FFFFFF',
                border: 'none',
                borderRadius: '12px',
                fontSize: '13px',
                fontWeight: 500,
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                padding: '10px 14px',
              }}
              labelStyle={{ color: '#374151', fontWeight: 600, marginBottom: '4px' }}
            />
            <Bar dataKey="savingsRate" radius={[8, 8, 0, 0]} maxBarSize={60} animationDuration={800} animationEasing="ease-out">
              {reportData.monthlyComparison.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.savingsRate >= 20 ? 'url(#greenGradient)' : entry.savingsRate >= 10 ? 'url(#amberGradient)' : 'url(#redGradient)'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Top Expenses & Statistics */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Top Expenses */}
        <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
          <h3 className="text-base font-semibold text-gray-900 mb-5">Top 5 Expenses</h3>
          <div className="space-y-3">
            {reportData.topExpenses.map((expense, index) => (
              <div key={expense.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-red-100 text-red-600 flex items-center justify-center text-sm font-semibold">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{expense.description}</p>
                    <p className="text-xs text-gray-500">{expense.category}</p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-red-600">{formatCurrency(expense.amount)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Key Statistics */}
        <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
          <h3 className="text-base font-semibold text-gray-900 mb-5">Key Statistics</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-gray-50 rounded-xl">
              <p className="text-xs text-gray-500 mb-1">Avg Monthly Income</p>
              <p className="text-lg font-bold text-emerald-600">{formatCurrency(reportData.avgMonthlyIncome)}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl">
              <p className="text-xs text-gray-500 mb-1">Avg Monthly Expense</p>
              <p className="text-lg font-bold text-red-600">{formatCurrency(reportData.avgMonthlyExpense)}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl">
              <p className="text-xs text-gray-500 mb-1">Total Transactions</p>
              <p className="text-lg font-bold text-indigo-600">{reportData.transactionCount}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl">
              <p className="text-xs text-gray-500 mb-1">Yearly Savings</p>
              <p className="text-lg font-bold text-amber-600">{formatCurrency(reportData.yearlyTotals.savings)}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
