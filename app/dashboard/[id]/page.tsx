import { notFound } from 'next/navigation'
import { getClientById, getFilesByClient } from '@/lib/supabase-server'
import { ClientForm } from '@/components/internal/ClientForm'
import { FileManager } from '@/components/internal/FileManager'
import { CopyLinkButton } from '@/components/internal/CopyLinkButton'

export const dynamic = 'force-dynamic'

interface Props {
  params: Promise<{ id: string }>
}

export default async function EditClientPage({ params }: Props) {
  const { id } = await params
  const [client, files] = await Promise.all([
    getClientById(id),
    getFilesByClient(id),
  ])

  if (!client) notFound()

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? ''
  const portalLink = `${appUrl}/viagem/${client.slug}`

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold" style={{ color: '#09282B' }}>Editar Cliente</h1>
        <div className="flex items-center gap-2 mt-2 flex-wrap">
          <span className="text-xs" style={{ color: '#104146' }}>Link do portal:</span>
          <code className="text-xs px-2 py-0.5 rounded" style={{ backgroundColor: 'rgba(203, 216, 206, 0.1)', color: '#325A5E' }}>{portalLink}</code>
          <CopyLinkButton link={portalLink} />
        </div>
      </div>
      <ClientForm client={client} />
      <div className="mt-10">
        <FileManager clientId={id} initialFiles={files} />
      </div>
    </div>
  )
}
