'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Client, toggleClientActive } from '@/lib/supabase'
import { formatDatePtBr } from '@/lib/utils'
import { EmptyState } from '@/components/shared/EmptyState'
import { useToast } from '@/components/shared/Toast'

interface Props {
  initialClients: Client[]
}

export function DashboardClientList({ initialClients }: Props) {
  const router = useRouter()
  const { showToast } = useToast()
  const [clients, setClients] = useState(initialClients)
  const [isPending, startTransition] = useTransition()
  const [query, setQuery] = useState('')

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? ''

  const filtered = query.trim() === '' ? clients : clients.filter(c =>
    c.name.toLowerCase().includes(query.toLowerCase()) ||
    c.destination.toLowerCase().includes(query.toLowerCase())
  )

  const handleCopyLink = (slug: string) => {
    const link = `${appUrl}/viagem/${slug}`
    navigator.clipboard.writeText(link).then(() => {
      showToast('Link copiado!', 'success')
    })
  }

  const handleToggleActive = async (client: Client) => {
    const newActive = !client.active
    setClients(prev =>
      prev.map(c => c.id === client.id ? { ...c, active: newActive } : c)
    )
    try {
      await toggleClientActive(client.id, newActive)
      showToast(
        newActive ? 'Cliente ativado.' : 'Cliente desativado.',
        'success'
      )
      startTransition(() => router.refresh())
    } catch {
      setClients(prev =>
        prev.map(c => c.id === client.id ? { ...c, active: client.active } : c)
      )
      showToast('Erro ao alterar status do cliente.', 'error')
    }
  }

  if (clients.length === 0) {
    return (
      <div className="rounded-2xl border shadow-sm" style={{ backgroundColor: '#F8F6F7', borderColor: 'rgba(203, 216, 206, 0.2)' }}>
        <EmptyState
          icon="✈️"
          title="Nenhum cliente cadastrado ainda"
          description="Comece cadastrando o primeiro cliente e fazendo upload dos documentos de viagem."
          action={{
            label: 'Cadastrar primeiro cliente',
            onClick: () => router.push('/dashboard/novo'),
          }}
        />
      </div>
    )
  }

  return (
    <div className="rounded-2xl border shadow-sm overflow-hidden" style={{ backgroundColor: '#F8F6F7', borderColor: 'rgba(203, 216, 206, 0.2)' }}>
      {/* Search bar */}
      <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(203, 216, 206, 0.15)' }}>
        <div style={{ position: 'relative', maxWidth: '320px' }}>
          <svg
            width="16" height="16" viewBox="0 0 24 24"
            fill="none" stroke="#7ab89a" strokeWidth="2"
            strokeLinecap="round" strokeLinejoin="round"
            style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
          >
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Buscar por nome ou destino…"
            style={{
              width: '100%',
              paddingLeft: '36px',
              paddingRight: '12px',
              paddingTop: '8px',
              paddingBottom: '8px',
              fontSize: '13px',
              backgroundColor: 'rgba(203, 216, 206, 0.08)',
              border: '1px solid rgba(203, 216, 206, 0.2)',
              borderRadius: '10px',
              color: '#09282B',
              outline: 'none',
            }}
            onFocus={e => { e.currentTarget.style.borderColor = '#c8f135'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(200, 241, 53, 0.12)' }}
            onBlur={e => { e.currentTarget.style.borderColor = 'rgba(203, 216, 206, 0.2)'; e.currentTarget.style.boxShadow = 'none' }}
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ backgroundColor: 'rgba(203, 216, 206, 0.1)', borderBottomColor: 'rgba(203, 216, 206, 0.2)', borderBottomWidth: '1px' }}>
              <th className="text-left px-5 py-3.5 font-medium" style={{ color: '#09282B' }}>Nome</th>
              <th className="text-left px-5 py-3.5 font-medium" style={{ color: '#09282B' }}>Destino</th>
              <th className="text-left px-5 py-3.5 font-medium hidden md:table-cell" style={{ color: '#09282B' }}>Período</th>
              <th className="text-left px-5 py-3.5 font-medium" style={{ color: '#09282B' }}>Status</th>
              <th className="text-right px-5 py-3.5 font-medium" style={{ color: '#09282B' }}>Ações</th>
            </tr>
          </thead>
          {filtered.length > 0 ? (
            <tbody>
              {filtered.map((client, idx) => (
                <tr
                  key={client.id}
                  style={{
                    borderBottomWidth: idx < filtered.length - 1 ? '1px' : '0',
                    borderBottomColor: 'rgba(203, 216, 206, 0.1)',
                    backgroundColor: 'transparent',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(203, 216, 206, 0.05)'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <td className="px-5 py-4">
                    <span className="font-medium" style={{ color: '#09282B' }}>{client.name}</span>
                  </td>
                  <td className="px-5 py-4" style={{ color: '#325A5E' }}>{client.destination}</td>
                  <td className="px-5 py-4 hidden md:table-cell text-xs" style={{ color: '#104146' }}>
                    {formatDatePtBr(client.travel_start)} → {formatDatePtBr(client.travel_end)}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
                      style={{
                        backgroundColor: client.active ? 'rgba(204, 237, 96, 0.2)' : 'rgba(203, 216, 206, 0.1)',
                        color: client.active ? '#09282B' : '#325A5E',
                      }}
                    >
                      {client.active ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/dashboard/${client.id}`}
                        className="px-3 py-1.5 text-xs font-medium rounded-lg transition-colors"
                        style={{
                          color: '#CCED60',
                          backgroundColor: 'rgba(204, 237, 96, 0.1)',
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(204, 237, 96, 0.2)'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(204, 237, 96, 0.1)'}
                      >
                        Editar
                      </Link>
                      <button
                        onClick={() => handleCopyLink(client.slug)}
                        className="px-3 py-1.5 text-xs font-medium rounded-lg transition-colors"
                        style={{
                          color: '#325A5E',
                          backgroundColor: 'rgba(203, 216, 206, 0.1)',
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(203, 216, 206, 0.2)'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(203, 216, 206, 0.1)'}
                      >
                        Copiar link
                      </button>
                      <button
                        onClick={() => handleToggleActive(client)}
                        className="px-3 py-1.5 text-xs font-medium rounded-lg transition-colors"
                        style={{
                          color: client.active ? '#09282B' : '#09282B',
                          backgroundColor: client.active ? 'rgba(204, 237, 96, 0.2)' : 'rgba(203, 216, 206, 0.2)',
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.opacity = '0.8'}
                        onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
                      >
                        {client.active ? 'Desativar' : 'Ativar'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          ) : (
            <tbody>
              <tr>
                <td colSpan={5} style={{ padding: '32px', textAlign: 'center' }}>
                  <p style={{ color: '#325A5E', fontSize: '14px' }}>Nenhum cliente encontrado para "{query}".</p>
                </td>
              </tr>
            </tbody>
          )}
        </table>
      </div>
    </div>
  )
}
