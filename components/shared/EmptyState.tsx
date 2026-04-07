interface EmptyStateProps {
  icon?: string
  title: string
  description?: string
  action?: {
    label: string
    onClick: () => void
  }
}

export function EmptyState({ icon = '📭', title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <span className="text-5xl mb-4">{icon}</span>
      <h3 className="text-lg font-semibold mb-1" style={{ color: '#325A5E' }}>{title}</h3>
      {description && <p className="text-sm mb-4" style={{ color: '#104146' }}>{description}</p>}
      {action && (
        <button
          onClick={action.onClick}
          className="mt-2 px-4 py-2 text-sm rounded-lg transition-colors"
          style={{
            backgroundColor: '#CCED60',
            color: '#09282B',
          }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#DDF29A'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#CCED60'}
        >
          {action.label}
        </button>
      )}
    </div>
  )
}
