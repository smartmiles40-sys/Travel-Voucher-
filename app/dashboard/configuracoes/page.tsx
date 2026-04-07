'use client'

import { useState, useEffect, useRef } from 'react'
import {
  AgencyConfig,
  getAgencyConfig,
  upsertAgencyConfig,
  uploadAgencyLogo,
} from '@/lib/supabase'

// ─── Sub-components ───────────────────────────────────────────────────────────

function Section({ title, description, children }: {
  title: string
  description?: string
  children: React.ReactNode
}) {
  return (
    <div style={{
      backgroundColor: '#F8F6F7',
      borderRadius: '16px',
      border: '1px solid rgba(203, 216, 206, 0.25)',
      overflow: 'hidden',
      marginBottom: '20px',
    }}>
      <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(203, 216, 206, 0.15)' }}>
        <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#09282B', margin: 0 }}>{title}</h2>
        {description && <p style={{ fontSize: '13px', color: '#325A5E', marginTop: '2px' }}>{description}</p>}
      </div>
      <div style={{ padding: '24px' }}>
        {children}
      </div>
    </div>
  )
}

function Field({ label, hint, htmlFor, children }: { label: string; hint?: string; htmlFor?: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: '20px' }}>
      <label htmlFor={htmlFor} style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#09282B', marginBottom: '6px', cursor: htmlFor ? 'pointer' : 'default' }}>
        {label}
      </label>
      {hint && <p style={{ fontSize: '12px', color: '#325A5E', marginBottom: '8px', marginTop: '-2px' }}>{hint}</p>}
      {children}
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 14px',
  fontSize: '14px',
  backgroundColor: '#fff',
  border: '1.5px solid rgba(203, 216, 206, 0.4)',
  borderRadius: '10px',
  color: '#09282B',
  outline: 'none',
  boxSizing: 'border-box',
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <span style={{ fontSize: '14px', color: '#09282B' }}>{label}</span>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        style={{
          width: '44px', height: '24px', borderRadius: '12px', border: 'none', cursor: 'pointer',
          backgroundColor: checked ? '#c8f135' : 'rgba(203, 216, 206, 0.3)',
          position: 'relative', transition: 'background-color 0.2s',
          flexShrink: 0,
        }}
        aria-checked={checked}
        role="switch"
      >
        <span style={{
          position: 'absolute', top: '3px',
          left: checked ? '22px' : '2px',
          width: '18px', height: '18px', borderRadius: '50%',
          backgroundColor: checked ? '#0d2b22' : '#7ab89a',
          transition: 'left 0.18s cubic-bezier(0.34, 1.56, 0.64, 1)',
        }} />
      </button>
    </div>
  )
}

// ─── Main page ────────────────────────────────────────────────────────────────

const DEFAULT_CONFIG: Omit<AgencyConfig, 'id' | 'updated_at'> = {
  agency_name: 'Se Tu For, Eu Vou',
  logo_url: null,
  primary_color: '#0d2b22',
  accent_color: '#c8f135',
  timezone: 'America/Sao_Paulo',
  language: 'pt-BR',
  custom_domain: null,
  dark_mode: false,
}

const TIMEZONES = [
  'America/Sao_Paulo',
  'America/Manaus',
  'America/Belem',
  'America/Fortaleza',
  'America/Recife',
  'America/Bahia',
  'America/Noronha',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'Europe/Lisbon',
  'Europe/London',
  'Europe/Paris',
  'Europe/Madrid',
  'UTC',
]

export default function ConfiguracoesPage() {
  const [config, setConfig] = useState<Omit<AgencyConfig, 'id' | 'updated_at'>>(DEFAULT_CONFIG)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadingLogo, setUploadingLogo] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    getAgencyConfig().then(data => {
      if (data) {
        const { id: _, updated_at: __, ...rest } = data
        setConfig(rest)
      }
      setLoading(false)
    })
  }, [])

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      setError('Arquivo muito grande. O máximo permitido é 2MB.')
      e.target.value = ''
      return
    }
    setUploadingLogo(true)
    setError(null)
    try {
      const url = await uploadAgencyLogo(file)
      const updated = { ...config, logo_url: url }
      setConfig(updated)
      // Auto-save logo URL immediately so it isn't lost if user navigates away
      await upsertAgencyConfig(updated)
      window.dispatchEvent(new CustomEvent('agency-config-updated'))
    } catch {
      setError('Erro ao fazer upload do logo.')
    } finally {
      setUploadingLogo(false)
      e.target.value = ''
    }
  }

  const handleSave = async () => {
    setSaving(true)
    setSaved(false)
    setError(null)
    try {
      await upsertAgencyConfig(config)
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
      window.dispatchEvent(new CustomEvent('agency-config-updated'))
    } catch {
      setError('Erro ao salvar configurações.')
    } finally {
      setSaving(false)
    }
  }

  const set = <K extends keyof typeof config>(key: K, value: typeof config[K]) => {
    setConfig(prev => ({ ...prev, [key]: value }))
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '200px' }}>
        <div style={{ width: '28px', height: '28px', borderRadius: '50%', border: '3px solid rgba(200, 241, 53, 0.2)', borderTopColor: '#c8f135', animation: 'spin 0.7s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
      </div>
    )
  }

  return (
    <div>
      <style>{`
        input[type="color"]::-webkit-color-swatch-wrapper { padding: 0; }
        input[type="color"]::-webkit-color-swatch { border: none; border-radius: 6px; }
        select:focus, input[type="text"]:focus, input[type="url"]:focus { border-color: #c8f135 !important; box-shadow: 0 0 0 3px rgba(200, 241, 53, 0.15); }
      `}</style>

      <div className="mb-8">
        <h1 className="text-2xl font-bold" style={{ color: '#09282B' }}>Configurações</h1>
        <p className="text-sm mt-1" style={{ color: '#325A5E' }}>Gerencie as configurações da agência e do portal.</p>
      </div>

      {/* ── Identidade ── */}
      <Section title="Identidade da Agência" description="Logo e nome exibidos na barra lateral e no portal do cliente.">
        <Field label="Logo da Agência" hint="Recomendado: PNG ou SVG com fundo transparente, mínimo 64×64px.">
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{
              width: '64px', height: '64px', borderRadius: '14px',
              backgroundColor: '#0d2b22',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              overflow: 'hidden', flexShrink: 0,
              border: '2px solid rgba(200, 241, 53, 0.2)',
            }}>
              {config.logo_url ? (
                <img src={config.logo_url} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <span style={{ color: '#c8f135', fontSize: '22px', fontWeight: 700 }}>
                  {config.agency_name.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <div>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploadingLogo}
                style={{
                  padding: '8px 16px', fontSize: '13px', fontWeight: 600,
                  backgroundColor: uploadingLogo ? 'rgba(200, 241, 53, 0.3)' : '#c8f135',
                  color: '#0d2b22', border: 'none', borderRadius: '10px', cursor: uploadingLogo ? 'wait' : 'pointer',
                }}
              >
                {uploadingLogo ? 'Enviando…' : 'Alterar Logo'}
              </button>
              {config.logo_url && (
                <button
                  type="button"
                  onClick={() => set('logo_url', null)}
                  style={{
                    marginLeft: '8px', padding: '8px 12px', fontSize: '13px',
                    backgroundColor: 'transparent', color: '#7ab89a',
                    border: '1px solid rgba(203, 216, 206, 0.3)', borderRadius: '10px', cursor: 'pointer',
                  }}
                >
                  Remover
                </button>
              )}
              <input ref={fileRef} type="file" accept="image/*" onChange={handleLogoUpload} style={{ display: 'none' }} />
              <p style={{ fontSize: '12px', color: '#7ab89a', marginTop: '6px' }}>JPG, PNG, SVG, WebP · máx 2MB</p>
            </div>
          </div>
        </Field>

        <Field label="Nome da Agência" htmlFor="agency_name">
          <input
            id="agency_name"
            type="text"
            value={config.agency_name}
            onChange={e => set('agency_name', e.target.value)}
            style={inputStyle}
            maxLength={60}
          />
        </Field>
      </Section>

      {/* ── Aparência ── */}
      <Section title="Aparência" description="Tema e paleta de cores do painel.">
        <div style={{ marginBottom: '20px' }}>
          <Toggle
            checked={config.dark_mode}
            onChange={v => set('dark_mode', v)}
            label="Modo Escuro"
          />
          <p style={{ fontSize: '12px', color: '#7ab89a', marginTop: '6px' }}>
            Altera o tema do painel para escuro. (Em construção — aplicação visual em breve.)
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <Field label="Cor Primária">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <input
                type="color"
                value={config.primary_color}
                onChange={e => set('primary_color', e.target.value)}
                style={{
                  width: '44px', height: '44px', padding: '2px', borderRadius: '10px',
                  border: '1.5px solid rgba(203, 216, 206, 0.4)', cursor: 'pointer',
                  backgroundColor: '#fff',
                }}
              />
              <input
                type="text"
                value={config.primary_color}
                onChange={e => set('primary_color', e.target.value)}
                style={{ ...inputStyle, width: '120px', fontFamily: 'monospace', fontSize: '13px' }}
                maxLength={7}
              />
            </div>
          </Field>
          <Field label="Cor de Destaque">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <input
                type="color"
                value={config.accent_color}
                onChange={e => set('accent_color', e.target.value)}
                style={{
                  width: '44px', height: '44px', padding: '2px', borderRadius: '10px',
                  border: '1.5px solid rgba(203, 216, 206, 0.4)', cursor: 'pointer',
                  backgroundColor: '#fff',
                }}
              />
              <input
                type="text"
                value={config.accent_color}
                onChange={e => set('accent_color', e.target.value)}
                style={{ ...inputStyle, width: '120px', fontFamily: 'monospace', fontSize: '13px' }}
                maxLength={7}
              />
            </div>
          </Field>
        </div>
      </Section>

      {/* ── Regionalização ── */}
      <Section title="Regionalização" description="Fuso horário e idioma do painel.">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <Field label="Fuso Horário" htmlFor="timezone">
            <select
              id="timezone"
              value={config.timezone}
              onChange={e => set('timezone', e.target.value)}
              style={{ ...inputStyle, cursor: 'pointer' }}
            >
              {TIMEZONES.map(tz => (
                <option key={tz} value={tz}>{tz.replace(/_/g, ' ')}</option>
              ))}
            </select>
          </Field>
          <Field label="Idioma" htmlFor="language">
            <select
              id="language"
              value={config.language}
              onChange={e => set('language', e.target.value as AgencyConfig['language'])}
              style={{ ...inputStyle, cursor: 'pointer' }}
            >
              <option value="pt-BR">Português (BR)</option>
              <option value="en">English</option>
              <option value="es">Español</option>
            </select>
          </Field>
        </div>
      </Section>

      {/* ── Portal do Cliente ── */}
      <Section title="Portal do Cliente" description="Configurações de acesso do viajante.">
        <Field label="Domínio Personalizado" htmlFor="custom_domain" hint="Ex: voucher.minhaagencia.com.br — configure o CNAME no seu DNS apontando para nosso servidor.">
          <input
            id="custom_domain"
            type="url"
            value={config.custom_domain ?? ''}
            onChange={e => set('custom_domain', e.target.value || null)}
            placeholder="https://voucher.suaagencia.com.br"
            style={inputStyle}
          />
        </Field>
      </Section>

      {/* ── Save bar ── */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '16px 24px', backgroundColor: '#F8F6F7',
        border: '1px solid rgba(203, 216, 206, 0.25)', borderRadius: '14px',
      }}>
        <div>
          {error && <p style={{ fontSize: '13px', color: '#f87171' }}>{error}</p>}
          {saved && <p style={{ fontSize: '13px', color: '#4a7a00' }}>✓ Configurações salvas com sucesso.</p>}
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          style={{
            padding: '10px 24px', fontSize: '14px', fontWeight: 600,
            backgroundColor: saving ? 'rgba(200, 241, 53, 0.4)' : '#c8f135',
            color: '#0d2b22', border: 'none', borderRadius: '12px',
            cursor: saving ? 'wait' : 'pointer',
            transition: 'background-color 0.15s',
          }}
        >
          {saving ? 'Salvando…' : 'Salvar Alterações'}
        </button>
      </div>
    </div>
  )
}
