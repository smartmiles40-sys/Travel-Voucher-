'use client'

import { useState } from 'react'
import { formatFileSize } from '@/lib/utils'

interface FileCardProps {
  id: string
  displayName: string
  fileUrl: string
  fileType: string
  fileSize: number | null
  signedUrl?: string
  showDelete?: boolean
  onDelete?: (id: string, fileUrl: string) => void
  onRename?: (id: string, newName: string) => void
  portalVariant?: boolean
}

function FileIcon({ fileType }: { fileType: string }) {
  if (fileType.startsWith('image/')) {
    return <span className="text-3xl">🖼️</span>
  }
  if (fileType === 'application/pdf') {
    return <span className="text-3xl">📄</span>
  }
  return <span className="text-3xl">📎</span>
}

export function FileCard({
  id,
  displayName,
  fileUrl,
  fileType,
  fileSize,
  signedUrl,
  showDelete = false,
  onDelete,
  onRename,
  portalVariant = false,
}: FileCardProps) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(displayName)
  const [urlError, setUrlError] = useState(false)

  const handleOpen = () => {
    if (!signedUrl) { setUrlError(true); return }
    window.open(signedUrl, '_blank', 'noopener,noreferrer')
  }

  const handleDownload = async () => {
    if (!signedUrl) { setUrlError(true); return }
    const a = document.createElement('a')
    a.href = signedUrl
    a.download = displayName
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }

  const handleRenameSubmit = () => {
    if (name.trim() && onRename) {
      onRename(id, name.trim())
    }
    setEditing(false)
  }

  if (portalVariant) {
    return (
      <div
        className="rounded-xl p-4 flex flex-col gap-3 hover:bg-opacity-12 transition-all group"
        style={{
          backgroundColor: 'rgba(203, 216, 206, 0.08)',
          borderColor: 'rgba(203, 216, 206, 0.3)',
          borderWidth: '1px',
        }}
      >
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: 'rgba(203, 216, 206, 0.1)' }}>
            {urlError ? <span className="text-xl">⚠️</span> : <FileIcon fileType={fileType} />}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[#F8F6F7] text-sm font-medium truncate">{displayName}</p>
            {fileSize && (
              <p className="text-[#CBD8CE] text-xs mt-0.5">{formatFileSize(fileSize)}</p>
            )}
            {urlError && (
              <p className="text-red-400 text-xs mt-1">Arquivo temporariamente indisponível</p>
            )}
          </div>
        </div>
        {!urlError && (
          <div className="flex gap-2">
            <button
              onClick={handleOpen}
              className="flex-1 py-2 text-xs font-medium rounded-lg transition-colors"
              style={{
                color: '#CCED60',
                borderColor: 'rgba(204, 237, 96, 0.4)',
                borderWidth: '1px',
                backgroundColor: 'transparent',
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(204, 237, 96, 0.1)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              Visualizar
            </button>
            <button
              onClick={handleDownload}
              className="flex-1 py-2 text-xs font-medium rounded-lg transition-colors"
              style={{
                color: '#09282B',
                backgroundColor: '#CCED60',
                border: 'none',
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#DDF29A'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#CCED60'}
            >
              Baixar
            </button>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="bg-white border border-gray-100 rounded-xl p-4 flex items-start gap-3 shadow-sm hover:shadow-md transition-shadow">
      <div className="w-12 h-12 bg-gray-50 rounded-lg flex items-center justify-center flex-shrink-0">
        <FileIcon fileType={fileType} />
      </div>
      <div className="flex-1 min-w-0">
        {editing ? (
          <div className="flex gap-2 mb-1">
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleRenameSubmit()}
              className="flex-1 text-sm border border-blue-300 rounded px-2 py-0.5 focus:outline-none focus:ring-1 focus:ring-blue-500"
              autoFocus
            />
            <button onClick={handleRenameSubmit} className="text-xs text-blue-600 hover:text-blue-800">Salvar</button>
            <button onClick={() => { setEditing(false); setName(displayName) }} className="text-xs text-gray-500 hover:text-gray-700">Cancelar</button>
          </div>
        ) : (
          <p className="text-sm font-medium text-gray-800 truncate">{displayName}</p>
        )}
        {fileSize && <p className="text-xs text-gray-400 mt-0.5">{formatFileSize(fileSize)}</p>}
      </div>
      <div className="flex items-center gap-1 flex-shrink-0">
        {onRename && !editing && (
          <button
            onClick={() => setEditing(true)}
            className="p-1.5 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors text-xs"
            title="Renomear"
          >
            ✏️
          </button>
        )}
        <button
          onClick={handleOpen}
          className="p-1.5 text-gray-400 hover:text-green-600 rounded-lg hover:bg-green-50 transition-colors text-xs"
          title="Visualizar"
        >
          👁️
        </button>
        {showDelete && onDelete && (
          <button
            onClick={() => onDelete(id, fileUrl)}
            className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors text-xs"
            title="Excluir"
          >
            🗑️
          </button>
        )}
      </div>
    </div>
  )
}
