'use client'

import { useState } from 'react'
import { Category } from '@/lib/supabase'
import { CATEGORY_ICONS, CATEGORY_LABELS } from '@/lib/utils'
import { TabNav } from '@/components/shared/TabNav'
import { FileCard } from '@/components/shared/FileCard'
import { FileWithSignedUrl } from '@/app/viagem/[slug]/page'

interface Props {
  files: FileWithSignedUrl[]
  categories: Category[]
}

export function PortalFileSection({ files, categories }: Props) {
  const [activeTab, setActiveTab] = useState<Category>(categories[0])

  const tabs = categories.map(cat => ({
    key: cat,
    label: CATEGORY_LABELS[cat],
    icon: CATEGORY_ICONS[cat],
    count: files.filter(f => f.category === cat).length,
  }))

  const visibleFiles = files.filter(f => f.category === activeTab)

  return (
    <div>
      <TabNav
        tabs={tabs}
        activeTab={activeTab}
        onChange={(key) => setActiveTab(key as Category)}
        variant="portal"
      />

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleFiles.map((file, i) => (
          <div
            key={file.id}
            className="animate-fade-up"
            style={{ animationDelay: `${i * 80}ms`, opacity: 0, animationFillMode: 'forwards' }}
          >
            <FileCard
              id={file.id}
              displayName={file.display_name}
              fileUrl={file.file_url}
              fileType={file.file_type}
              fileSize={file.file_size}
              signedUrl={file.signedUrl}
              portalVariant
            />
          </div>
        ))}
      </div>
    </div>
  )
}
