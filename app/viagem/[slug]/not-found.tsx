export default function NotFound() {
  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ backgroundColor: '#0a0f1e' }}
    >
      <div className="text-center">
        <p className="text-6xl mb-6">✈️</p>
        <h1
          className="text-3xl font-bold mb-3"
          style={{ fontFamily: "'Playfair Display', serif", color: '#f5f5f0' }}
        >
          Link não encontrado
        </h1>
        <p style={{ color: '#8b8fa8' }} className="text-sm max-w-xs mx-auto">
          Entre em contato com sua agência para obter o link correto dos seus documentos de viagem.
        </p>
      </div>
    </div>
  )
}
