import { ReactNode } from 'react'

interface NavigationItem {
  id: string
  label: string
  icon: ReactNode
  onClick: () => void
  isActive?: boolean
}

interface SideNavigationProps {
  items: NavigationItem[]
  title?: string
  subtitle?: string
}

export function SideNavigation({ items, title = 'Navigation', subtitle }: SideNavigationProps) {
  return (
    <aside className="w-64 bg-[#1e2433] border-r border-gray-700/50 flex flex-col h-full">
      {/* Header */}
      <div className="p-6 border-b border-gray-700/50">
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        {subtitle && (
          <p className="text-sm text-gray-400 mt-1">{subtitle}</p>
        )}
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={item.onClick}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              item.isActive
                ? 'bg-[#e05d38] text-white shadow-lg'
                : 'text-gray-400 hover:bg-[#252b3b] hover:text-gray-200'
            }`}
          >
            <div className="w-5 h-5 flex-shrink-0">{item.icon}</div>
            <span className="font-medium text-sm truncate">{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Footer Info */}
      <div className="p-4 border-t border-gray-700/50">
        <div className="text-xs text-gray-500 text-center">
          Guest Management System
        </div>
      </div>
    </aside>
  )
}
