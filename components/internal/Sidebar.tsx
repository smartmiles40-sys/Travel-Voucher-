'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import { createBrowserSupabase, getAgencyConfig, AgencyConfig } from '@/lib/supabase'

// ─── SVG Icons ────────────────────────────────────────────────────────────────

const Icon = ({ children }: { children: React.ReactNode }) => (
  <svg
    width="20" height="20" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" strokeWidth="1.6"
    strokeLinecap="round" strokeLinejoin="round"
    style={{ flexShrink: 0 }}
  >
    {children}
  </svg>
)

const HomeIcon     = () => <Icon><path d="M3 12L12 3L21 12V21H15V15H9V21H3V12Z"/></Icon>
const UsersIcon    = () => <Icon><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></Icon>
const PlaneIcon    = () => <Icon><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.8 19.8 0 0 1-3.07-8.67A2 2 0 0 1 3.6 1.15h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.73a16 16 0 0 0 6.29 6.29l.95-.95a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></Icon>
const MountainIcon = () => <Icon><path d="M3 20L8.5 10L12 15L15 11L21 20H3Z"/><circle cx="17" cy="6" r="2"/></Icon>
const CalendarIcon = () => <Icon><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></Icon>
const FolderIcon   = () => <Icon><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></Icon>
const SettingsIcon = () => <Icon><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></Icon>
const LogOutIcon   = () => <Icon><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16,17 21,12 16,7"/><line x1="21" y1="12" x2="9" y2="12"/></Icon>
const PlusIcon     = () => <Icon><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></Icon>

// ─── Nav items definition ─────────────────────────────────────────────────────

const NAV_ITEMS = [
  { href: '/dashboard',               label: 'Dashboard',     Icon: HomeIcon     },
  { href: '/dashboard/clientes',      label: 'Clientes',      Icon: UsersIcon    },
  { href: '/dashboard/viagens',       label: 'Viagens',       Icon: PlaneIcon    },
  { href: '/dashboard/expedicoes',    label: 'Expedições',    Icon: MountainIcon },
  { href: '/dashboard/calendario',    label: 'Calendário',    Icon: CalendarIcon },
  { href: '/dashboard/arquivos',      label: 'Arquivos',      Icon: FolderIcon   },
  { href: '/dashboard/configuracoes', label: 'Configurações', Icon: SettingsIcon },
] as const

// ─── Active href detection ────────────────────────────────────────────────────
// /dashboard/novo and /dashboard/[id] (UUIDs) both belong to the Clientes section.

function getActiveHref(pathname: string): string {
  if (pathname === '/dashboard') return '/dashboard'
  const knownPrefixes = [
    '/dashboard/clientes',
    '/dashboard/viagens',
    '/dashboard/expedicoes',
    '/dashboard/calendario',
    '/dashboard/arquivos',
    '/dashboard/configuracoes',
  ]
  for (const prefix of knownPrefixes) {
    if (pathname.startsWith(prefix)) return prefix
  }
  // Catches /dashboard/novo and /dashboard/[uuid]
  return '/dashboard/clientes'
}

// ─── Sidebar component ────────────────────────────────────────────────────────

export function Sidebar() {
  const pathname = usePathname()
  const router   = useRouter()
  const [expanded, setExpanded] = useState(false)
  const [agencyConfig, setAgencyConfig] = useState<AgencyConfig | null>(null)
  const activeHref = getActiveHref(pathname)

  useEffect(() => {
    getAgencyConfig().then(setAgencyConfig)
    const refresh = () => getAgencyConfig().then(setAgencyConfig)
    window.addEventListener('agency-config-updated', refresh)
    return () => window.removeEventListener('agency-config-updated', refresh)
  }, [])

  const handleLogout = async () => {
    const supabase = createBrowserSupabase()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <aside
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        height: '100vh',
        width: expanded ? '200px' : '64px',
        backgroundColor: '#0d2b22',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 50,
        transition: 'width 0.22s ease',
        overflow: 'hidden',
        borderRight: '1px solid rgba(200, 241, 53, 0.08)',
      }}
    >
      {/* ── Logo ── */}
      <div style={{
        height: '64px',
        display: 'flex',
        alignItems: 'center',
        padding: '0 18px',
        flexShrink: 0,
        borderBottom: '1px solid rgba(200, 241, 53, 0.06)',
      }}>
        <Link href="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
          {/* Icone da marca — folha estilizada */}
          <div style={{
            width: '28px', height: '28px', flexShrink: 0,
            backgroundColor: '#c8f135', borderRadius: '8px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '14px', fontWeight: 700, color: '#0d2b22',
            lineHeight: 1,
            overflow: 'hidden',
          }}>
            {agencyConfig?.logo_url ? (
              <img
                src={agencyConfig.logo_url}
                alt="Logo"
                style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }}
              />
            ) : (
              (agencyConfig?.agency_name?.charAt(0).toUpperCase() ?? 'S')
            )}
          </div>
          <span style={{
            color: '#c8f135',
            fontWeight: 700,
            fontSize: '13px',
            letterSpacing: '0.06em',
            whiteSpace: 'nowrap',
            opacity: expanded ? 1 : 0,
            transition: 'opacity 0.15s ease',
          }}>
            {agencyConfig?.agency_name ?? 'STFEV'}
          </span>
        </Link>
      </div>

      {/* ── Nav items ── */}
      <nav style={{ flex: 1, padding: '8px 0', overflowY: 'auto', overflowX: 'hidden' }}>
        {NAV_ITEMS.map(({ href, label, Icon: NavIcon }) => {
          const isActive = activeHref === href
          return (
            <div key={href} style={{ position: 'relative' }} className="group">
              <Link
                href={href}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  height: '44px',
                  padding: '0 18px',
                  color: isActive ? '#c8f135' : '#7ab89a',
                  backgroundColor: isActive ? 'rgba(200, 241, 53, 0.12)' : 'transparent',
                  textDecoration: 'none',
                  borderLeft: isActive ? '3px solid #c8f135' : '3px solid transparent',
                  transition: 'background-color 0.15s, color 0.15s',
                }}
                onMouseEnter={e => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = 'rgba(200, 241, 53, 0.07)'
                    e.currentTarget.style.color = '#b8e882'
                  }
                }}
                onMouseLeave={e => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = 'transparent'
                    e.currentTarget.style.color = '#7ab89a'
                  }
                }}
              >
                <NavIcon />
                <span style={{
                  fontSize: '13px',
                  fontWeight: isActive ? 600 : 400,
                  whiteSpace: 'nowrap',
                  opacity: expanded ? 1 : 0,
                  transition: 'opacity 0.15s ease',
                }}>
                  {label}
                </span>
              </Link>

              {/* Tooltip — visível quando collapsed e hover */}
              {!expanded && (
                <span
                  className="opacity-0 group-hover:opacity-100"
                  style={{
                    position: 'absolute',
                    left: '100%',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    marginLeft: '10px',
                    padding: '5px 10px',
                    borderRadius: '7px',
                    fontSize: '12px',
                    fontWeight: 500,
                    whiteSpace: 'nowrap',
                    pointerEvents: 'none',
                    backgroundColor: '#1a4535',
                    color: '#c8f135',
                    border: '1px solid rgba(200, 241, 53, 0.18)',
                    zIndex: 100,
                    transition: 'opacity 0.12s ease',
                  }}
                >
                  {label}
                </span>
              )}
            </div>
          )
        })}
      </nav>

      {/* ── Footer: Novo Cliente + Logout ── */}
      <div style={{
        padding: '8px 0 12px',
        borderTop: '1px solid rgba(200, 241, 53, 0.06)',
        flexShrink: 0,
      }}>
        {/* Botão Novo Cliente */}
        <div style={{ position: 'relative' }} className="group">
          <Link
            href="/dashboard/novo"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              height: '44px',
              padding: '0 18px',
              color: '#c8f135',
              textDecoration: 'none',
              backgroundColor: 'rgba(200, 241, 53, 0.08)',
              transition: 'background-color 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.backgroundColor = 'rgba(200, 241, 53, 0.16)' }}
            onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'rgba(200, 241, 53, 0.08)' }}
          >
            <PlusIcon />
            <span style={{
              fontSize: '13px',
              fontWeight: 600,
              whiteSpace: 'nowrap',
              opacity: expanded ? 1 : 0,
              transition: 'opacity 0.15s ease',
            }}>
              Novo Cliente
            </span>
          </Link>
          {!expanded && (
            <span
              className="opacity-0 group-hover:opacity-100"
              style={{
                position: 'absolute',
                left: '100%',
                top: '50%',
                transform: 'translateY(-50%)',
                marginLeft: '10px',
                padding: '5px 10px',
                borderRadius: '7px',
                fontSize: '12px',
                fontWeight: 500,
                whiteSpace: 'nowrap',
                pointerEvents: 'none',
                backgroundColor: '#1a4535',
                color: '#c8f135',
                border: '1px solid rgba(200, 241, 53, 0.18)',
                zIndex: 100,
                transition: 'opacity 0.12s ease',
              }}
            >
              Novo Cliente
            </span>
          )}
        </div>

        {/* Logout */}
        <div style={{ position: 'relative' }} className="group">
          <button
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              height: '44px',
              padding: '0 18px',
              width: '100%',
              color: '#4a7a5a',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              transition: 'color 0.15s',
              textAlign: 'left',
            }}
            onMouseEnter={e => { e.currentTarget.style.color = '#f87171' }}
            onMouseLeave={e => { e.currentTarget.style.color = '#4a7a5a' }}
          >
            <LogOutIcon />
            <span style={{
              fontSize: '13px',
              whiteSpace: 'nowrap',
              opacity: expanded ? 1 : 0,
              transition: 'opacity 0.15s ease',
            }}>
              Sair
            </span>
          </button>
          {!expanded && (
            <span
              className="opacity-0 group-hover:opacity-100"
              style={{
                position: 'absolute',
                left: '100%',
                top: '50%',
                transform: 'translateY(-50%)',
                marginLeft: '10px',
                padding: '5px 10px',
                borderRadius: '7px',
                fontSize: '12px',
                fontWeight: 500,
                whiteSpace: 'nowrap',
                pointerEvents: 'none',
                backgroundColor: '#2d1a1a',
                color: '#f87171',
                border: '1px solid rgba(248, 113, 113, 0.2)',
                zIndex: 100,
                transition: 'opacity 0.12s ease',
              }}
            >
              Sair
            </span>
          )}
        </div>
      </div>
    </aside>
  )
}
