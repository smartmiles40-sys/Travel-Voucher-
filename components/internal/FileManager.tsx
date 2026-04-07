'use client'

import { useState, useCallback, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  TravelFile, Category,
  uploadFile, createTravelFile,
  updateFileDisplayName, deleteTravelFile,
  getSignedUrlClient
} from '@/lib/supabase'
import { CATEGORIES, CATEGORY_LABELS, CATEGORY_ICONS } from '@/lib/utils'
import { TabNav } from '@/components/shared/TabNav'
import { FileCard } from '@/components/shared/FileCard'
import { EmptyState } from '@/components/shared/EmptyState'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { useToast } from '@/components/shared/Toast'

interface FileWithSignedUrl extends TravelFile {
  signedUrl?: string
}

interface Props {
  clientId: string
  initialFiles: TravelFile[]
}

const ACCEPTED_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
const MAX_FILE_SIZE = 50 * 1024 * 1024 // 50MB

export function FileManager({ clientId, initialFiles }: Props) {
  const router = useRouter()
  const { showToast } = useToast()
  const [activeTab, setActiveTab] = useState<Category>('aereo')
  const [files, setFiles] = useState<FileWithSignedUrl[]>(initialFiles)
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState<{ id: string; url: string } | null>(null)

  const filesInTab = files.filter(f => f.category === activeTab)

  const tabs = CATEGORIES.map(cat => ({
    key: cat,
    label: CATEGORY_LABELS[cat],
    icon: CATEGORY_ICONS[cat],
    count: files.filter(f => f.category === cat).length,
  }))

  const fetchSignedUrl = async (file: TravelFile): Promise<string | undefined> => {
    const { data } = await getSignedUrlClient(file.file_url)
    return data?.signedUrl
  }

  const loadSignedUrls = async (newFiles: TravelFile[]) => {
    const withUrls = await Promise.all(
      newFiles.map(async (f) => ({
        ...f,
        signedUrl: await fetchSignedUrl(f),
      }))
    )
    setFiles(prev => {
      const ids = new Set(withUrls.map(f => f.id))
      return [...prev.filter(f => !ids.has(f.id)), ...withUrls]
    })
  }

  const handleUpload = async (rawFiles: FileList | File[]) => {
    const fileArr = Array.from(rawFiles)

    const invalid = fileArr.find(f => !ACCEPTED_TYPES.includes(f.type))
    if (invalid) {
      showToast(`Tipo não suportado: ${invalid.name}. Use PDF, JPG, PNG ou WebP.`, 'error')
      return
    }

    const tooLarge = fileArr.find(f => f.size > MAX_FILE_SIZE)
    if (tooLarge) {
      showToast(`Arquivo muito grande. Limite: 50MB`, 'error')
      return
    }

    setUploading(true)
    const uploaded: TravelFile[] = []

    for (const file of fileArr) {
      try {
        const { url } = await uploadFile(file, clientId, activeTab)
        const travelFile = await createTravelFile({
          client_id: clientId,
          category: activeTab,
          display_name: file.name.replace(/\.[^/.]+$/, ''),
          file_url: url,
          file_type: file.type,
          file_size: file.size,
        })
        uploaded.push(travelFile)
      } catch (err) {
        console.error(err)
        showToast(`Erro ao enviar "${file.name}". Tente novamente.`, 'error')
      }
    }

    if (uploaded.length > 0) {
      showToast(`${uploaded.length} arquivo(s) enviado(s)!`, 'success')
      await loadSignedUrls(uploaded)
      router.refresh()
    }

    setUploading(false)
  }

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    if (e.dataTransfer.files.length) {
      await handleUpload(e.dataTransfer.files)
    }
  }, [activeTab, clientId])

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      await handleUpload(e.target.files)
      e.target.value = ''
    }
  }

  const handleRename = async (id: string, newName: string) => {
    try {
      await updateFileDisplayName(id, newName)
      setFiles(prev => prev.map(f => f.id === id ? { ...f, display_name: newName } : f))
      showToast('Nome atualizado!', 'success')
    } catch {
      showToast('Erro ao renomear arquivo.', 'error')
    }
  }

  const handleDeleteRequest = (id: string, url: string) => {
    setConfirmDelete({ id, url })
  }

  const handleDeleteConfirm = async () => {
    if (!confirmDelete) return
    try {
      await deleteTravelFile(confirmDelete.id, confirmDelete.url)
      setFiles(prev => prev.filter(f => f.id !== confirmDelete.id))
      showToast('Arquivo excluído.', 'success')
      router.refresh()
    } catch {
      showToast('Erro ao excluir arquivo.', 'error')
    }
    setConfirmDelete(null)
  }

  const getOrLoadSignedUrl = async (file: FileWithSignedUrl) => {
    if (file.signedUrl) return
    const url = await fetchSignedUrl(file)
    setFiles(prev => prev.map(f => f.id === file.id ? { ...f, signedUrl: url } : f))
  }

  // Load signed URLs on mount for visible tab
  useEffect(() => {
    const visible = initialFiles.filter(f => f.category === activeTab)
    if (visible.length > 0) loadSignedUrls(visible)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div>
      <h2 className="text-lg font-semibold mb-4" style={{ color: '#09282B' }}>Arquivos de Viagem</h2>

      <TabNav
        tabs={tabs}
        activeTab={activeTab}
        onChange={(key) => {
          setActiveTab(key as Category)
          const tabFiles = files.filter(f => f.category === key && !f.signedUrl)
          if (tabFiles.length > 0) loadSignedUrls(tabFiles)
        }}
        variant="internal"
      />

      <div className="mt-4">
        {/* Upload zone */}
        <label
          className={`block cursor-pointer border-2 border-dashed rounded-xl p-6 text-center transition-all mb-4 ${
            dragging
              ? 'bg-opacity-100'
              : 'hover:bg-opacity-30'
          } ${uploading ? 'opacity-60 pointer-events-none' : ''}`}
          style={{
            borderColor: dragging ? '#CCED60' : '#CBD8CE',
            backgroundColor: dragging ? 'rgba(204, 237, 96, 0.15)' : 'transparent',
          }}
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <span className="text-2xl">{uploading ? '⏳' : '📤'}</span>
          <p className="text-sm mt-1" style={{ color: '#325A5E' }}>
            {uploading ? 'Enviando...' : 'Arraste arquivos ou clique para selecionar'}
          </p>
          <p className="text-xs mt-0.5" style={{ color: '#104146' }}>PDF, JPG, PNG, WebP — máx. 50MB por arquivo</p>
          <input
            type="file"
            multiple
            accept=".pdf,.jpg,.jpeg,.png,.webp"
            className="hidden"
            onChange={handleFileInput}
          />
        </label>

        {/* Files list */}
        {filesInTab.length === 0 ? (
          <EmptyState
            icon="📂"
            title="Nenhum arquivo nesta categoria"
            description="Faça upload de arquivos usando a área acima."
          />
        ) : (
          <div className="space-y-2">
            {filesInTab.map(file => (
              <div
                key={file.id}
                onMouseEnter={() => getOrLoadSignedUrl(file)}
                onTouchStart={() => getOrLoadSignedUrl(file)}
                onFocus={() => getOrLoadSignedUrl(file)}
                tabIndex={0}
              >
                <FileCard
                  id={file.id}
                  displayName={file.display_name}
                  fileUrl={file.file_url}
                  fileType={file.file_type}
                  fileSize={file.file_size}
                  signedUrl={file.signedUrl}
                  showDelete
                  onDelete={handleDeleteRequest}
                  onRename={handleRename}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!confirmDelete}
        title="Excluir arquivo"
        message="Tem certeza? Esta ação não pode ser desfeita."
        confirmLabel="Excluir"
        cancelLabel="Cancelar"
        danger
        onConfirm={handleDeleteConfirm}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  )
}
