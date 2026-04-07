'use client'

import { createContext, useContext, useState, useCallback, ReactNode } from 'react'

type ToastType = 'success' | 'error' | 'info'

interface ToastItem {
  id: string
  message: string
  type: ToastType
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void
}

const ToastContext = createContext<ToastContextValue>({ showToast: () => {} })

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    const id = Math.random().toString(36).slice(2)
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 4000)
  }, [])

  const colorMap: Record<ToastType, { bg: string; text: string }> = {
    success: { bg: '#CCED60', text: '#09282B' },
    error: { bg: '#EF4444', text: '#F8F6F7' },
    info: { bg: '#09282B', text: '#F8F6F7' },
  }

  const icons: Record<ToastType, string> = {
    success: '✓',
    error: '✕',
    info: 'ℹ',
  }

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
        {toasts.map(toast => {
          const colors = colorMap[toast.type]
          return (
            <div
              key={toast.id}
              className="px-4 py-3 rounded-lg shadow-lg flex items-center gap-2 min-w-[240px] max-w-sm animate-slide-in"
              style={{
                backgroundColor: colors.bg,
                color: colors.text,
              }}
            >
              <span className="font-bold text-sm">{icons[toast.type]}</span>
              <span className="text-sm">{toast.message}</span>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  return useContext(ToastContext)
}
