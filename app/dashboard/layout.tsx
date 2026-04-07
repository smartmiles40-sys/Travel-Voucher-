import { Sidebar } from '@/components/internal/Sidebar'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#F0F4F1' }}>
      <Sidebar />
      {/* Área principal — margem fixa de 64px para a sidebar colapsada */}
      <main style={{ marginLeft: '64px', flex: 1, minHeight: '100vh' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '36px 32px' }}>
          {children}
        </div>
      </main>
    </div>
  )
}
