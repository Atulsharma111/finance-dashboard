import { useApp } from '../context/AppContext'
import { CardSkeleton } from './Skeleton'

export default function SummaryCards() {
  const { transactions, isLoading } = useApp()

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
    )
  }

  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0)

  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0)

  const balance = totalIncome - totalExpense

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const cards = [
    {
      title: 'Total Balance',
      amount: balance,
      icon: (
        <span className="text-xl font-bold">₹</span>
      ),
      gradient: 'from-blue-500 to-indigo-600',
      bgGradient: 'from-blue-50 to-indigo-50',
      textColor: 'text-blue-600',
      change: '+12.5%',
      changePositive: true,
    },
    {
      title: 'Total Income',
      amount: totalIncome,
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
        </svg>
      ),
      gradient: 'from-emerald-500 to-teal-600',
      bgGradient: 'from-emerald-50 to-teal-50',
      textColor: 'text-emerald-600',
      change: '+8.2%',
      changePositive: true,
    },
    {
      title: 'Total Expenses',
      amount: totalExpense,
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
        </svg>
      ),
      gradient: 'from-red-500 to-rose-600',
      bgGradient: 'from-red-50 to-rose-50',
      textColor: 'text-red-600',
      change: '-3.1%',
      changePositive: false,
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
      {cards.map((card) => (
        <div
          key={card.title}
          className={`bg-gradient-to-br ${card.bgGradient} rounded-2xl p-5 sm:p-6 border border-gray-200/50 shadow-sm hover:shadow-lg transition-all duration-300`}
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">{card.title}</p>
              <p className={`text-2xl sm:text-3xl font-bold mt-2 ${card.textColor}`}>
                {formatCurrency(card.amount)}
              </p>
              <div className="flex items-center gap-1.5 mt-3">
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                  card.changePositive
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-red-100 text-red-700'
                }`}>
                  {card.change}
                </span>
                <span className="text-xs text-gray-500">vs last month</span>
              </div>
            </div>
            <div className={`w-12 h-12 bg-gradient-to-br ${card.gradient} rounded-xl flex items-center justify-center shadow-lg`}>
              <span className="text-white">{card.icon}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
