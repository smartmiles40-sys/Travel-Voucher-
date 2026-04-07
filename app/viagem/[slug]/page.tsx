import { notFound } from 'next/navigation'
import { getClientBySlug, getFilesByClient, getSignedUrl } from '@/lib/supabase-server'
import type { TravelFile } from '@/lib/supabase'
import { CATEGORIES, CATEGORY_ICONS, CATEGORY_LABELS } from '@/lib/utils'
import { PortalHero } from '@/components/portal/PortalHero'
import { PortalFileSection } from '@/components/portal/PortalFileSection'
import { PortalFooter } from '@/components/portal/PortalFooter'

export const dynamic = 'force-dynamic'

interface Props {
  params: Promise<{ slug: string }>
}

export interface FileWithSignedUrl extends TravelFile {
  signedUrl: string
}

export default async function PortalPage({ params }: Props) {
  const { slug } = await params
  const client = await getClientBySlug(slug)

  if (!client) notFound()

  const rawFiles = await getFilesByClient(client.id)

  // Generate signed URLs server-side
  const files: FileWithSignedUrl[] = await Promise.all(
    rawFiles.map(async (f) => ({
      ...f,
      signedUrl: await getSignedUrl(f.file_url),
    }))
  )

  const categoriesWithFiles = CATEGORIES.filter(cat =>
    files.some(f => f.category === cat)
  )

  let coverSignedUrl: string | null = null
  if (client.cover_image_url) {
    coverSignedUrl = await getSignedUrl(client.cover_image_url)
  }

  return (
    <div
      className="min-h-screen"
      style={{ backgroundColor: '#09282B', color: '#F8F6F7' }}
    >
      <PortalHero
        name={client.name}
        destination={client.destination}
        travelStart={client.travel_start}
        travelEnd={client.travel_end}
        coverImageUrl={coverSignedUrl}
      />

      <div className="max-w-4xl mx-auto px-4 py-12">
        <PortalFileSection
          files={files}
          categories={categoriesWithFiles}
        />
      </div>

      <PortalFooter />
    </div>
  )
}
