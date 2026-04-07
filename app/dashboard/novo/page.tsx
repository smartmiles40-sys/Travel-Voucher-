import { ClientForm } from '@/components/internal/ClientForm'

export default function NovoClientePage() {
  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold" style={{ color: '#09282B' }}>Novo Cliente</h1>
        <p className="text-sm mt-1" style={{ color: '#325A5E' }}>Preencha os dados do cliente de viagem</p>
      </div>
      <ClientForm />
    </div>
  )
}
