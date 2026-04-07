import { getClients } from '@/lib/supabase-server'
import { RecentClientsList } from '@/components/internal/RecentClientsList'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const clients = await getClients()

  const total   = clients.length
  const active  = clients.filter(c => c.active).length

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold" style={{ color: '#09282B' }}>Dashboard</h1>
        <p className="text-sm mt-1" style={{ color: '#325A5E' }}>Visão geral da agência</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '36px' }}>
        <StatCard label="Total de Clientes" value={total}  accent="#c8f135" />
        <StatCard label="Portais Ativos"    value={active} accent="#34d399" />
        <StatCard label="Inativos"          value={total - active} accent="#94a3b8" />
      </div>

      {/* Clientes recentes */}
      <RecentClientsList clients={clients} />
    </div>
  )
}

function StatCard({ label, value, accent }: { label: string; value: number; accent: string }) {
  return (
    <div style={{
      backgroundColor: '#F8F6F7',
      borderRadius: '14px',
      padding: '20px 22px',
      border: '1px solid rgba(203, 216, 206, 0.2)',
    }}>
      <p className="text-xs font-medium uppercase tracking-wider mb-2" style={{ color: '#325A5E', letterSpacing: '0.08em' }}>
        {label}
      </p>
      <p className="text-3xl font-bold" style={{ color: '#09282B' }}>{value}</p>
      <div style={{ marginTop: '10px', height: '3px', borderRadius: '2px', backgroundColor: accent, width: '32px' }} />
    </div>
  )
}
