'use client'

import { useToast } from '@/components/shared/Toast'

export function CopyLinkButton({ link }: { link: string }) {
  const { showToast } = useToast()

  const handleCopy = () => {
    navigator.clipboard.writeText(link).then(() => {
      showToast('Link copiado!', 'success')
    })
  }

  return (
    <button
      onClick={handleCopy}
      className="text-xs font-medium transition-colors"
      style={{
        color: '#CCED60',
      }}
      onMouseEnter={(e) => e.currentTarget.style.color = '#DDF29A'}
      onMouseLeave={(e) => e.currentTarget.style.color = '#CCED60'}
    >
      Copiar
    </button>
  )
}
