import { ReactNode } from 'react'
import { useApp } from '../context/AppContext'

export interface NavItem {
  id: string
  label: string
  icon: ReactNode
}

interface SidebarProps {
  navItems: NavItem[]
  isOpen: boolean
  onToggle: () => void
}

export default function Sidebar({ navItems, isOpen, onToggle }: SidebarProps) {
  const { activeTab, setActiveTab } = useApp()

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onToggle}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full bg-white border-r border-gray-200 z-50 transition-all duration-300 ease-in-out ${
          isOpen ? 'w-64' : 'w-0 lg:w-20'
        } overflow-hidden`}
      >
        <div className="flex flex-col h-full">
          {/* Logo Section with Collapse Button */}
          <div className="h-16 flex items-center justify-between px-4 border-b border-gray-200">
            <div className={`flex items-center gap-3 ${!isOpen && 'lg:justify-center lg:w-full'}`}>
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-indigo-500/30">
                <span className="text-white font-bold text-lg">Z</span>
              </div>
              {isOpen && (
                <div className="overflow-hidden">
                  <h1 className="text-lg font-bold text-gray-900">Zorvyn</h1>
                  <p className="text-[10px] text-gray-500 -mt-0.5">Finance Dashboard</p>
                </div>
              )}
            </div>
            {/* Collapse Button - Only visible when sidebar is open */}
            {isOpen && (
              <button
                onClick={onToggle}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors hidden lg:flex"
                title="Collapse sidebar"
              >
                <svg
                  className="w-5 h-5 text-gray-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
                </svg>
              </button>
            )}
          </div>

          {/* Expand Button - When collapsed */}
          {!isOpen && (
            <div className="hidden lg:flex justify-center py-3 border-b border-gray-200">
              <button
                onClick={onToggle}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                title="Expand sidebar"
              >
                <svg
                  className="w-5 h-5 text-gray-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          )}

          {/* Navigation */}
          <nav className="flex-1 py-4 px-3 space-y-1.5 overflow-y-auto scrollbar-thin">
            {isOpen && (
              <p className="px-3 text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-3">
                Menu
              </p>
            )}
            {navItems.map((item) => {
              const isActive = activeTab === item.id
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  } ${!isOpen && 'lg:justify-center'}`}
                  title={!isOpen ? item.label : undefined}
                >
                  <span className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-white' : ''}`}>
                    {item.icon}
                  </span>
                  {isOpen && <span>{item.label}</span>}
                </button>
              )
            })}
          </nav>

          {/* User Info Footer */}
          {isOpen && (
            <div className="p-4 border-t border-gray-200">
              <div className="flex items-center gap-3 px-2">
                <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                <span className="text-xs text-gray-500">System Online</span>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Toggle Button */}
      <button
        onClick={onToggle}
        className={`fixed top-4 left-4 z-30 p-2 bg-white rounded-lg shadow-lg border border-gray-200 lg:hidden ${
          isOpen ? 'hidden' : ''
        }`}
      >
        <svg className="w-6 h-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
    </>
  )
}
