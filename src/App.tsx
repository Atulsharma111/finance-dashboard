import { useState } from 'react'
import { Header, SummaryCards, Charts, TransactionsTable, Insights, Analytics, Sidebar, Reports, AIInsights } from './components'
import { useApp } from './context/AppContext'
import { NavItem } from './components/Sidebar'

const navItems: NavItem[] = [
  {
    id: 'overview',
    label: 'Overview',
    icon: (
      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
      </svg>
    ),
  },
  {
    id: 'transactions',
    label: 'Transactions',
    icon: (
      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
    ),
  },
  {
    id: 'analytics',
    label: 'Analytics',
    icon: (
      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
  },
  {
    id: 'reports',
    label: 'Reports',
    icon: (
      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  },
]

export default function App() {
  const { activeTab } = useApp()
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen)

  const getPageTitle = () => {
    switch (activeTab) {
      case 'overview': return 'Dashboard Overview'
      case 'transactions': return 'Transactions'
      case 'analytics': return 'Analytics'
      case 'reports': return 'Financial Reports'
      default: return 'Dashboard'
    }
  }

  const getPageDescription = () => {
    switch (activeTab) {
      case 'overview': return 'Track your financial health at a glance'
      case 'transactions': return 'View and manage all your transactions'
      case 'analytics': return 'Deep dive into your financial data'
      case 'reports': return 'Comprehensive financial analysis and reports'
      default: return ''
    }
  }

  return (
    <div className="min-h-screen w-full bg-gray-100 transition-colors duration-300">
      {/* Sidebar */}
      <Sidebar navItems={navItems} isOpen={sidebarOpen} onToggle={toggleSidebar} />

      {/* Main Content */}
      <div className={`transition-all duration-300 ${sidebarOpen ? 'lg:ml-64' : 'lg:ml-20'}`}>
        {/* Header */}
        <Header onMenuToggle={toggleSidebar} sidebarOpen={sidebarOpen} />

        {/* Page Content */}
        <main className="p-4 sm:p-6 lg:p-8">
          {/* Page Title */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900">{getPageTitle()}</h1>
            <p className="text-sm text-gray-500 mt-1">{getPageDescription()}</p>
          </div>

          {/* Tab Content */}
          {activeTab === 'overview' && (
            <div className="space-y-6 animate-fadeIn">
              <SummaryCards />
              <AIInsights />
              <Charts />
              <Insights />
            </div>
          )}

          {activeTab === 'transactions' && (
            <div className="animate-fadeIn">
              <TransactionsTable />
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="animate-fadeIn">
              <Analytics />
            </div>
          )}

          {activeTab === 'reports' && (
            <div className="animate-fadeIn">
              <Reports />
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
