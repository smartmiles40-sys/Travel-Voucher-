'use client'

interface ConfirmDialogProps {
  open: boolean
  title?: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  onConfirm: () => void
  onCancel: () => void
  danger?: boolean
}

export function ConfirmDialog({
  open,
  title = 'Confirmar ação',
  message,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  onConfirm,
  onCancel,
  danger = false,
}: ConfirmDialogProps) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="rounded-xl shadow-2xl p-6 max-w-sm w-full mx-4" style={{ backgroundColor: '#F8F6F7' }}>
        <h3 className="text-lg font-semibold mb-2" style={{ color: '#09282B' }}>{title}</h3>
        <p className="text-sm mb-6" style={{ color: '#325A5E' }}>{message}</p>
        <div className="flex gap-3 justify-end">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-sm rounded-lg transition-colors"
            style={{
              color: '#325A5E',
              backgroundColor: 'rgba(203, 216, 206, 0.1)',
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(203, 216, 206, 0.2)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(203, 216, 206, 0.1)'}
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 text-sm rounded-lg transition-colors"
            style={{
              backgroundColor: danger ? '#EF4444' : '#CCED60',
              color: danger ? '#F8F6F7' : '#09282B',
            }}
            onMouseEnter={(e) => {
              if (danger) {
                e.currentTarget.style.backgroundColor = '#DC2626'
              } else {
                e.currentTarget.style.backgroundColor = '#DDF29A'
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = danger ? '#EF4444' : '#CCED60'
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
