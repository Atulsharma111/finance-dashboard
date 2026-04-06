import { useState } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Sector,
} from 'recharts'
import { useApp } from '../context/AppContext'
import { monthlyData } from '../data/mockData'
import { ChartSkeleton } from './Skeleton'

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

export default function Charts() {
  const { transactions, isLoading } = useApp()
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
        <ChartSkeleton />
        <ChartSkeleton />
      </div>
    )
  }

  const categoryData = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      const existing = acc.find(item => item.category === t.category)
      if (existing) {
        existing.amount += t.amount
      } else {
        acc.push({ category: t.category, amount: t.amount })
      }
      return acc
    }, [] as { category: string; amount: number }[])
    .sort((a, b) => b.amount - a.amount)

  const formatCurrency = (value: number) => `₹${(value / 1000).toFixed(0)}K`

  const gridColor = '#E5E7EB'
  const textColor = '#6B7280'

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
      <div className="bg-white  rounded-2xl p-5 sm:p-6 border border-gray-200  shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
          <div>
            <h3 className="text-base font-semibold text-gray-900 ">Monthly Overview</h3>
            <p className="text-xs text-gray-500  mt-0.5">Income vs Expense trends</p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
              <span className="text-gray-600 ">Income</span>
            </span>
            <span className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500"></span>
              <span className="text-gray-600 ">Expense</span>
            </span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
            <XAxis dataKey="month" stroke={textColor} fontSize={11} tickLine={false} axisLine={false} />
            <YAxis tickFormatter={formatCurrency} stroke={textColor} fontSize={11} tickLine={false} axisLine={false} width={50} />
            <Tooltip
              cursor={false}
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
              formatter={(value: number) => [`₹${value.toLocaleString('en-IN')}`, '']}
            />
            <Line
              type="monotone"
              dataKey="income"
              stroke="#10B981"
              strokeWidth={2.5}
              dot={{ fill: '#10B981', strokeWidth: 0, r: 4 }}
              activeDot={{ r: 6, strokeWidth: 2, stroke: '#fff' }}
              name="Income"
              animationDuration={800}
              animationEasing="ease-out"
            />
            <Line
              type="monotone"
              dataKey="expense"
              stroke="#EF4444"
              strokeWidth={2.5}
              dot={{ fill: '#EF4444', strokeWidth: 0, r: 4 }}
              activeDot={{ r: 6, strokeWidth: 2, stroke: '#fff' }}
              name="Expense"
              animationDuration={800}
              animationEasing="ease-out"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-gray-200 shadow-sm">
        <div className="mb-2">
          <h3 className="text-base font-semibold text-gray-900">Expense by Category</h3>
          <p className="text-sm text-gray-500 mt-0.5">Distribution of your spending</p>
        </div>
        {categoryData.length > 0 ? (
          <>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={0}
                  outerRadius={85}
                  dataKey="amount"
                  nameKey="category"
                  animationBegin={0}
                  animationDuration={1000}
                  animationEasing="ease-out"
                  stroke="none"
                  activeIndex={activeIndex !== null ? activeIndex : undefined}
                  activeShape={renderActiveShape}
                >
                  {categoryData.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number, name: string) => {
                    const total = categoryData.reduce((sum, item) => sum + item.amount, 0)
                    const percent = ((value / total) * 100).toFixed(1)
                    return [`₹${value.toLocaleString('en-IN')} (${percent}%)`, name]
                  }}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: 'none',
                    borderRadius: '12px',
                    color: '#1F2937',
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
              {categoryData.map((item, index) => (
                <div
                  key={item.category}
                  onMouseEnter={() => setActiveIndex(index)}
                  onMouseLeave={() => setActiveIndex(null)}
                  className={`flex items-center gap-2 px-2 py-1 rounded-lg transition-all duration-300 cursor-pointer hover:bg-gray-100 ${
                    activeIndex === index ? 'bg-gray-100' : ''
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full flex-shrink-0 transition-transform duration-300"
                    style={{
                      backgroundColor: COLORS[index % COLORS.length],
                      transform: activeIndex === index ? 'scale(1.3)' : 'scale(1)'
                    }}
                  />
                  <span className={`text-sm transition-all duration-300 ${
                    activeIndex === index ? 'font-semibold text-gray-900' : 'text-gray-600'
                  }`}>
                    {item.category}
                  </span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="h-[280px] flex items-center justify-center text-gray-500">
            <div className="text-center">
              <svg className="w-12 h-12 mx-auto text-gray-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <p className="text-sm font-medium">No expense data</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
