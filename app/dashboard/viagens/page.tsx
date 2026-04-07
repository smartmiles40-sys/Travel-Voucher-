export default function ViagensPage() {
  return <ComingSoon title="Viagens" description="Visualize e gerencie as viagens individuais de cada cliente." />
}

function ComingSoon({ title, description }: { title: string; description: string }) {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold" style={{ color: '#09282B' }}>{title}</h1>
        <p className="text-sm mt-1" style={{ color: '#325A5E' }}>{description}</p>
      </div>
      <div style={{
        backgroundColor: '#F8F6F7',
        border: '1px solid rgba(203, 216, 206, 0.25)',
        borderRadius: '16px',
        padding: '64px 32px',
        textAlign: 'center',
      }}>
        <div style={{
          width: '52px', height: '52px', borderRadius: '14px',
          backgroundColor: 'rgba(200, 241, 53, 0.12)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 16px', fontSize: '24px',
        }}>
          🚧
        </div>
        <p className="text-base font-semibold mb-2" style={{ color: '#09282B' }}>Em construção</p>
        <p className="text-sm" style={{ color: '#325A5E' }}>Esta seção está sendo desenvolvida. Em breve disponível.</p>
      </div>
    </div>
  )
}
