import Link from 'next/link'
import { getClients } from '@/lib/supabase-server'
import { DashboardClientList } from '@/components/internal/DashboardClientList'

export const dynamic = 'force-dynamic'

export default async function ClientesPage() {
  const clients = await getClients()

  return (
    <div>
      <style>{`.novo-cliente-btn:hover { background-color: #DDF299 !important; }`}</style>
      <div className="mb-6" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#09282B' }}>Clientes</h1>
          <p className="text-sm mt-1" style={{ color: '#325A5E' }}>
            {clients.length} cliente{clients.length !== 1 ? 's' : ''} cadastrado{clients.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Link
          href="/dashboard/novo"
          className="novo-cliente-btn px-4 py-2.5 text-sm font-semibold rounded-xl"
          style={{ backgroundColor: '#c8f135', color: '#09282B', textDecoration: 'none' }}
        >
          + Novo Cliente
        </Link>
      </div>
      <DashboardClientList initialClients={clients} />
    </div>
  )
}
