'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Client, ClientFormData, ClientType, createClient, updateClient, uploadCoverImage } from '@/lib/supabase'
import { useToast } from '@/components/shared/Toast'

// ─── Input masks ──────────────────────────────────────────────────────────────

function maskPhone(value: string): string {
  const d = value.replace(/\D/g, '').slice(0, 11)
  if (d.length <= 10) return d.replace(/(\d{2})(\d{0,4})(\d{0,4})/, (_, a, b, c) => `(${a}) ${b}${c ? '-' + c : ''}`)
  return d.replace(/(\d{2})(\d{5})(\d{0,4})/, (_, a, b, c) => `(${a}) ${b}${c ? '-' + c : ''}`)
}

function maskCpf(value: string): string {
  const d = value.replace(/\D/g, '').slice(0, 11)
  return d.replace(/(\d{3})(\d{0,3})(\d{0,3})(\d{0,2})/, (_, a, b, c, e) =>
    [a, b, c].filter(Boolean).join('.') + (e ? '-' + e : '')
  )
}

// ─── Toggle component ─────────────────────────────────────────────────────────

function Toggle({
  checked, onChange, label, description,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
  description?: string
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px' }}>
      <div style={{ flex: 1 }}>
        <p className="text-sm font-medium" style={{ color: '#09282B' }}>{label}</p>
        {description && <p className="text-xs mt-0.5" style={{ color: '#325A5E' }}>{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        style={{
          width: '44px', height: '24px', flexShrink: 0,
          backgroundColor: checked ? '#c8f135' : '#CBD8CE',
          borderRadius: '12px', position: 'relative',
          transition: 'background-color 0.18s', cursor: 'pointer',
          border: 'none', outline: 'none',
        }}
      >
        <span style={{
          position: 'absolute', top: '2px',
          left: checked ? '22px' : '2px',
          width: '20px', height: '20px',
          backgroundColor: 'white', borderRadius: '50%',
          transition: 'left 0.18s',
          boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
        }} />
      </button>
    </div>
  )
}

// ─── Section header ───────────────────────────────────────────────────────────

function Section({ title }: { title: string }) {
  return (
    <div style={{
      borderTop: '1px solid rgba(203, 216, 206, 0.3)',
      paddingTop: '20px',
      marginTop: '4px',
    }}>
      <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#325A5E', letterSpacing: '0.1em' }}>
        {title}
      </p>
    </div>
  )
}

// ─── Extended form state ──────────────────────────────────────────────────────

interface ExtendedFormState extends Omit<ClientFormData, 'travelers_count'> {
  email: string
  whatsapp: string
  cpf: string
  birth_date: string
  client_type: ClientType
  travelers_count: string   // kept as string for input; parsed on submit
  generate_link: boolean    // UI-only
  send_whatsapp_link: boolean // UI-only
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface Props {
  client?: Client
}

// ─── Main component ───────────────────────────────────────────────────────────

export function ClientForm({ client }: Props) {
  const router    = useRouter()
  const { showToast } = useToast()
  const [loading, setLoading] = useState(false)
  const [coverFile, setCoverFile]     = useState<File | null>(null)
  const [coverPreview, setCoverPreview] = useState<string | null>(client?.cover_image_url ?? null)

  const [form, setForm] = useState<ExtendedFormState>({
    // DB fields
    name:             client?.name              ?? '',
    destination:      client?.destination       ?? '',
    travel_start:     client?.travel_start      ?? '',
    travel_end:       client?.travel_end        ?? '',
    cover_image_url:  client?.cover_image_url   ?? null,
    internal_notes:   client?.internal_notes    ?? '',
    // Extended fields
    email:            client?.email             ?? '',
    whatsapp:         client?.whatsapp          ?? '',
    cpf:              client?.cpf               ?? '',
    birth_date:       client?.birth_date        ?? '',
    client_type:      client?.client_type       ?? 'individual',
    travelers_count:  String(client?.travelers_count ?? ''),
    generate_link:    true,
    send_whatsapp_link: false,
  })

  const set = <K extends keyof ExtendedFormState>(key: K, value: ExtendedFormState[K]) =>
    setForm(p => ({ ...p, [key]: value }))

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 10 * 1024 * 1024) {
      showToast('Arquivo muito grande. Limite: 10MB', 'error')
      return
    }
    setCoverFile(file)
    setCoverPreview(URL.createObjectURL(file))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const formData: ClientFormData = {
      name:            form.name,
      destination:     form.destination,
      travel_start:    form.travel_start,
      travel_end:      form.travel_end,
      cover_image_url: form.cover_image_url,
      internal_notes:  form.internal_notes,
      // Extended — stored in state, sent when DB migration is done
      email:           form.email     || undefined,
      whatsapp:        form.whatsapp  || undefined,
      cpf:             form.cpf       || undefined,
      birth_date:      form.birth_date || undefined,
      client_type:     form.client_type,
      travelers_count: form.travelers_count ? Number(form.travelers_count) : undefined,
    }

    try {
      if (client) {
        let coverUrl = form.cover_image_url
        if (coverFile) coverUrl = await uploadCoverImage(coverFile, client.id)
        await updateClient(client.id, { ...formData, cover_image_url: coverUrl })
        showToast('Cliente atualizado com sucesso!', 'success')
        router.refresh()
      } else {
        const newClient = await createClient({ ...formData, cover_image_url: null })
        if (coverFile) {
          const coverUrl = await uploadCoverImage(coverFile, newClient.id)
          await updateClient(newClient.id, { ...formData, cover_image_url: coverUrl })
        }
        showToast('Cliente cadastrado com sucesso!', 'success')
        router.push(`/dashboard/${newClient.id}`)
      }
    } catch {
      showToast('Erro ao salvar cliente. Tente novamente.', 'error')
    } finally {
      setLoading(false)
    }
  }

  // ─── Shared input styles ──────────────────────────────────────────────────

  const inp: React.CSSProperties = {
    width: '100%', padding: '10px 14px',
    border: '1.5px solid #CBD8CE', borderRadius: '10px',
    fontSize: '14px', outline: 'none',
    backgroundColor: '#FFFFFF', color: '#09282B',
    transition: 'border-color 0.15s, box-shadow 0.15s',
  }
  const onFocus = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    e.target.style.borderColor = '#c8f135'
    e.target.style.boxShadow   = '0 0 0 3px rgba(200, 241, 53, 0.2)'
  }
  const onBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    e.target.style.borderColor = '#CBD8CE'
    e.target.style.boxShadow   = 'none'
  }
  const lbl = 'block text-sm font-medium mb-1.5'

  const CLIENT_TYPES: { value: ClientType; label: string }[] = [
    { value: 'individual', label: 'Viagem Individual' },
    { value: 'expedicao',  label: 'Expedição'         },
    { value: 'ambos',      label: 'Ambos'             },
  ]

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border shadow-sm"
      style={{ backgroundColor: '#F8F6F7', borderColor: 'rgba(203, 216, 206, 0.2)' }}
    >
      <div style={{ padding: '28px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

        {/* ── Seção: Dados Pessoais ── */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider mb-4" style={{ color: '#325A5E', letterSpacing: '0.1em' }}>
            Dados Pessoais
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

            {/* Nome */}
            <div>
              <label className={lbl} style={{ color: '#09282B' }}>Nome completo *</label>
              <input type="text" required value={form.name}
                onChange={e => set('name', e.target.value)}
                style={inp} onFocus={onFocus} onBlur={onBlur}
                placeholder="Ex: Maria Silva" />
            </div>

            {/* Email */}
            <div>
              <label className={lbl} style={{ color: '#09282B' }}>Email *</label>
              <input type="email" required value={form.email}
                onChange={e => set('email', e.target.value)}
                style={inp} onFocus={onFocus} onBlur={onBlur}
                placeholder="maria@email.com" />
            </div>

            {/* WhatsApp + CPF */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label className={lbl} style={{ color: '#09282B' }}>WhatsApp *</label>
                <input type="tel" required value={form.whatsapp}
                  onChange={e => set('whatsapp', maskPhone(e.target.value))}
                  style={inp} onFocus={onFocus} onBlur={onBlur}
                  placeholder="(11) 99999-9999" />
              </div>
              <div>
                <label className={lbl} style={{ color: '#09282B' }}>CPF</label>
                <input type="text" value={form.cpf}
                  onChange={e => set('cpf', maskCpf(e.target.value))}
                  style={inp} onFocus={onFocus} onBlur={onBlur}
                  placeholder="000.000.000-00" />
              </div>
            </div>

            {/* Nascimento + Tipo de cliente */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label className={lbl} style={{ color: '#09282B' }}>Data de nascimento</label>
                <input type="date" value={form.birth_date}
                  onChange={e => set('birth_date', e.target.value)}
                  style={inp} onFocus={onFocus} onBlur={onBlur} />
              </div>
              <div>
                <label className={lbl} style={{ color: '#09282B' }}>Tipo de cliente</label>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {CLIENT_TYPES.map(({ value, label }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => set('client_type', value)}
                      style={{
                        flex: 1,
                        padding: '9px 8px',
                        borderRadius: '9px',
                        border: '1.5px solid',
                        borderColor: form.client_type === value ? '#c8f135' : '#CBD8CE',
                        backgroundColor: form.client_type === value ? 'rgba(200, 241, 53, 0.12)' : '#FFFFFF',
                        color: form.client_type === value ? '#3a5e00' : '#325A5E',
                        fontSize: '12px',
                        fontWeight: form.client_type === value ? 600 : 400,
                        cursor: 'pointer',
                        transition: 'all 0.15s',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Seção: Dados da Viagem ── */}
        <Section title="Dados da Viagem" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '-8px' }}>

          {/* Destino */}
          <div>
            <label className={lbl} style={{ color: '#09282B' }}>Destino *</label>
            <input type="text" required value={form.destination}
              onChange={e => set('destination', e.target.value)}
              style={inp} onFocus={onFocus} onBlur={onBlur}
              placeholder="Ex: Paris, França" />
          </div>

          {/* Datas */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label className={lbl} style={{ color: '#09282B' }}>Data de início *</label>
              <input type="date" required value={form.travel_start}
                onChange={e => set('travel_start', e.target.value)}
                style={inp} onFocus={onFocus} onBlur={onBlur} />
            </div>
            <div>
              <label className={lbl} style={{ color: '#09282B' }}>Data de retorno *</label>
              <input type="date" required value={form.travel_end}
                onChange={e => set('travel_end', e.target.value)}
                style={inp} onFocus={onFocus} onBlur={onBlur} />
            </div>
          </div>

          {/* Número de viajantes */}
          <div>
            <label className={lbl} style={{ color: '#09282B' }}>Número de viajantes</label>
            <input type="number" min="1" value={form.travelers_count}
              onChange={e => set('travelers_count', e.target.value)}
              style={{ ...inp, maxWidth: '180px' }}
              onFocus={onFocus} onBlur={onBlur}
              placeholder="1" />
          </div>

          {/* Foto de capa */}
          <div>
            <label className={lbl} style={{ color: '#09282B' }}>Foto de capa</label>
            <div style={{ display: 'flex', alignItems: 'start', gap: '12px' }}>
              {coverPreview && (
                <div style={{ width: '80px', height: '56px', borderRadius: '10px', overflow: 'hidden', flexShrink: 0 }}>
                  <img src={coverPreview} alt="Capa" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              )}
              <label
                style={{ flex: 1, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px dashed #CBD8CE', borderRadius: '10px', padding: '14px', transition: 'all 0.15s' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = '#c8f135'; e.currentTarget.style.backgroundColor = 'rgba(200, 241, 53, 0.04)' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = '#CBD8CE'; e.currentTarget.style.backgroundColor = 'transparent' }}
              >
                <div style={{ textAlign: 'center' }}>
                  <span style={{ fontSize: '20px' }}>🖼️</span>
                  <p style={{ fontSize: '11px', color: '#325A5E', marginTop: '4px' }}>JPG, PNG, WebP — máx. 10MB</p>
                  <p style={{ fontSize: '11px', fontWeight: 600, color: '#c8f135', marginTop: '2px' }}>Clique para selecionar</p>
                </div>
                <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleCoverChange} />
              </label>
            </div>
          </div>

          {/* Observações */}
          <div>
            <label className={lbl} style={{ color: '#09282B' }}>Observações internas</label>
            <textarea
              value={form.internal_notes ?? ''}
              onChange={e => set('internal_notes', e.target.value)}
              rows={3}
              style={{ ...inp, resize: 'vertical' } as React.CSSProperties}
              onFocus={onFocus} onBlur={onBlur}
              placeholder="Notas visíveis apenas para a equipe interna..."
            />
          </div>
        </div>

        {/* ── Seção: Acesso ao Voucher ── */}
        <Section title="Acesso ao Voucher" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '-8px' }}>
          <Toggle
            checked={form.generate_link}
            onChange={v => set('generate_link', v)}
            label="Gerar link de acesso automático ao salvar"
            description="Cria o link do portal do cliente imediatamente após o cadastro."
          />
          <Toggle
            checked={form.send_whatsapp_link}
            onChange={v => set('send_whatsapp_link', v)}
            label="Enviar link por WhatsApp ao salvar"
            description="Abre o WhatsApp com mensagem pré-preenchida para o cliente."
          />
        </div>

        {/* ── Botões ── */}
        <div style={{
          display: 'flex', justifyContent: 'flex-end', gap: '10px',
          paddingTop: '8px',
          borderTop: '1px solid rgba(203, 216, 206, 0.25)',
          marginTop: '4px',
        }}>
          <button
            type="button"
            onClick={() => router.back()}
            style={{
              padding: '10px 20px', fontSize: '14px', borderRadius: '10px',
              color: '#325A5E', backgroundColor: 'transparent',
              border: '1.5px solid #CBD8CE', cursor: 'pointer',
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.backgroundColor = 'rgba(203, 216, 206, 0.1)' }}
            onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'transparent' }}
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={loading}
            style={{
              padding: '10px 28px', fontSize: '14px', fontWeight: 600, borderRadius: '10px',
              backgroundColor: '#c8f135', color: '#09282B',
              border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.6 : 1, transition: 'background-color 0.15s',
            }}
            onMouseEnter={e => { if (!loading) e.currentTarget.style.backgroundColor = '#daf567' }}
            onMouseLeave={e => { e.currentTarget.style.backgroundColor = '#c8f135' }}
          >
            {loading ? 'Salvando...' : client ? 'Salvar alterações' : 'Salvar Cliente'}
          </button>
        </div>

      </div>
    </form>
  )
}
