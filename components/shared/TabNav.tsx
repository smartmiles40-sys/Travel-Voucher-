'use client'

interface Tab {
  key: string
  label: string
  icon: string
  count?: number
}

interface TabNavProps {
  tabs: Tab[]
  activeTab: string
  onChange: (key: string) => void
  variant?: 'internal' | 'portal'
}

export function TabNav({ tabs, activeTab, onChange, variant = 'internal' }: TabNavProps) {
  const isPortal = variant === 'portal'

  return (
    <div className="overflow-x-auto">
      <div className="flex gap-1 min-w-max">
        {tabs.map(tab => {
          const isActive = tab.key === activeTab
          return (
            <button
              key={tab.key}
              onClick={() => onChange(tab.key)}
              className={`
                flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap
                ${isPortal
                  ? isActive
                    ? 'text-[#09282B] bg-[#CCED60] border border-[#CCED60]'
                    : 'text-[#CBD8CE] hover:text-[#F8F6F7] hover:bg-white/5 border border-transparent'
                  : isActive
                    ? 'bg-[#09282B] text-[#F8F6F7] shadow-sm'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100 border border-transparent'
                }
              `}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span className={`
                  text-xs rounded-full px-1.5 py-0.5 font-semibold
                  ${isPortal
                    ? isActive ? 'bg-[#09282B]/20 text-[#09282B]' : 'bg-white/10 text-[#CBD8CE]'
                    : isActive ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-600'
                  }
                `}>
                  {tab.count}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
