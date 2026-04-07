'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Client } from '@/lib/supabase'

interface Props {
  clients: Client[]
}

export function RecentClientsList({ clients }: Props) {
  const [query, setQuery] = useState('')

  const filtered = query.trim() === ''
    ? clients.slice(0, 5)
    : clients.filter(c =>
        c.name.toLowerCase().includes(query.toLowerCase()) ||
        c.destination.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 20)

  return (
    <div style={{
      backgroundColor: '#F8F6F7',
      borderRadius: '16px',
      border: '1px solid rgba(203, 216, 206, 0.25)',
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        padding: '20px 24px 12px',
        borderBottom: '1px solid rgba(203, 216, 206, 0.15)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px',
        flexWrap: 'wrap',
      }}>
        <h2 className="text-base font-semibold" style={{ color: '#09282B' }}>Clientes Recentes</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Search */}
          <div style={{ position: 'relative' }}>
            <svg
              width="14" height="14" viewBox="0 0 24 24"
              fill="none" stroke="#7ab89a" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round"
              style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
            >
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Buscar cliente…"
              style={{
                paddingLeft: '30px',
                paddingRight: '10px',
                paddingTop: '6px',
                paddingBottom: '6px',
                fontSize: '12px',
                backgroundColor: 'rgba(203, 216, 206, 0.08)',
                border: '1px solid rgba(203, 216, 206, 0.2)',
                borderRadius: '8px',
                color: '#09282B',
                outline: 'none',
                width: '180px',
              }}
              onFocus={e => { e.currentTarget.style.borderColor = '#c8f135'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(200, 241, 53, 0.12)' }}
              onBlur={e => { e.currentTarget.style.borderColor = 'rgba(203, 216, 206, 0.2)'; e.currentTarget.style.boxShadow = 'none' }}
            />
          </div>
          <Link
            href="/dashboard/clientes"
            className="text-xs font-medium hover:underline"
            style={{ color: '#325A5E', whiteSpace: 'nowrap' }}
          >
            Ver todos →
          </Link>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div style={{ padding: '32px 24px', textAlign: 'center' }}>
          {query.trim() !== '' ? (
            <p style={{ color: '#325A5E', fontSize: '14px' }}>Nenhum resultado para "{query}".</p>
          ) : (
            <>
              <p style={{ color: '#325A5E', fontSize: '14px' }}>Nenhum cliente cadastrado ainda.</p>
              <Link
                href="/dashboard/novo"
                className="inline-block mt-3 px-4 py-2 text-sm font-medium rounded-xl"
                style={{ backgroundColor: '#c8f135', color: '#09282B' }}
              >
                + Cadastrar primeiro cliente
              </Link>
            </>
          )}
        </div>
      ) : (
        <div>
          {filtered.map((client, i) => (
            <Link
              key={client.id}
              href={`/dashboard/${client.id}`}
              className="recent-client-row"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '14px 24px',
                borderBottom: i < filtered.length - 1 ? '1px solid rgba(203, 216, 206, 0.15)' : 'none',
                textDecoration: 'none',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '36px', height: '36px', borderRadius: '50%',
                  backgroundColor: '#0d2b22', color: '#c8f135',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '13px', fontWeight: 700, flexShrink: 0,
                }}>
                  {client.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-medium" style={{ color: '#09282B' }}>{client.name}</p>
                  <p className="text-xs" style={{ color: '#325A5E' }}>{client.destination}</p>
                </div>
              </div>
              <span style={{
                fontSize: '11px', fontWeight: 600, padding: '3px 9px', borderRadius: '20px',
                backgroundColor: client.active ? 'rgba(200, 241, 53, 0.15)' : 'rgba(148,163,184,0.12)',
                color: client.active ? '#4a7a00' : '#64748b',
              }}>
                {client.active ? 'Ativo' : 'Inativo'}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
