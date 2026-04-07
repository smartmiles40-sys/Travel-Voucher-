import { createBrowserClient } from '@supabase/ssr'
import { generateSlug } from './slugify'

// ─── Types ───────────────────────────────────────────────────────────────────

export type Category = 'aereo' | 'hospedagem' | 'transfer' | 'seguro' | 'outros'

export type ClientType = 'individual' | 'expedicao' | 'ambos'

export interface Client {
  id: string
  name: string
  destination: string
  travel_start: string
  travel_end: string
  cover_image_url: string | null
  internal_notes: string | null
  slug: string
  active: boolean
  created_at: string
  // Extended fields — TODO: add columns to DB via migration
  email?: string | null
  whatsapp?: string | null
  cpf?: string | null
  birth_date?: string | null
  client_type?: ClientType | null
  travelers_count?: number | null
}

export interface TravelFile {
  id: string
  client_id: string
  category: Category
  display_name: string
  file_url: string
  file_type: string
  file_size: number | null
  created_at: string
}

export interface ClientFormData {
  name: string
  destination: string
  travel_start: string
  travel_end: string
  cover_image_url?: string | null
  internal_notes?: string | null
  // Extended fields — TODO: add columns to DB via migration
  email?: string
  whatsapp?: string
  cpf?: string
  birth_date?: string
  client_type?: ClientType
  travelers_count?: number
}

// ─── Browser client factory ───────────────────────────────────────────────────

export function createBrowserSupabase() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}

// ─── Signed URL helper (browser) ─────────────────────────────────────────────

const SIGNED_URL_EXPIRY = 604800 // 7 days in seconds

export function getSignedUrlClient(fileUrl: string) {
  const supabase = createBrowserSupabase()
  const path = fileUrl.startsWith('http')
    ? fileUrl.split('/travel-files/')[1]
    : fileUrl
  return supabase.storage
    .from('travel-files')
    .createSignedUrl(path, SIGNED_URL_EXPIRY)
}

// ─── Client mutations (browser) ──────────────────────────────────────────────

export async function createClient(formData: ClientFormData): Promise<Client> {
  const supabase = createBrowserSupabase()
  const slug = generateSlug()
  // Explicit column selection — only fields that exist in the current DB schema.
  // TODO: when migration is run, add email, whatsapp, cpf, birth_date,
  //       client_type, travelers_count to this payload.
  const { data, error } = await supabase
    .from('clients')
    .insert({
      name: formData.name,
      destination: formData.destination,
      travel_start: formData.travel_start,
      travel_end: formData.travel_end,
      cover_image_url: formData.cover_image_url ?? null,
      internal_notes: formData.internal_notes ?? null,
      slug,
    })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateClient(id: string, formData: ClientFormData): Promise<Client> {
  const supabase = createBrowserSupabase()
  // TODO: include extended fields once DB migration is done.
  const { data, error } = await supabase
    .from('clients')
    .update({
      name: formData.name,
      destination: formData.destination,
      travel_start: formData.travel_start,
      travel_end: formData.travel_end,
      cover_image_url: formData.cover_image_url ?? null,
      internal_notes: formData.internal_notes ?? null,
    })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function toggleClientActive(id: string, active: boolean): Promise<void> {
  const supabase = createBrowserSupabase()
  const { error } = await supabase
    .from('clients')
    .update({ active })
    .eq('id', id)
  if (error) throw error
}

// ─── Travel file mutations (browser) ─────────────────────────────────────────

export async function createTravelFile(file: Omit<TravelFile, 'id' | 'created_at'>): Promise<TravelFile> {
  const supabase = createBrowserSupabase()
  const { data, error } = await supabase
    .from('travel_files')
    .insert(file)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateFileDisplayName(id: string, displayName: string): Promise<void> {
  const supabase = createBrowserSupabase()
  const { error } = await supabase
    .from('travel_files')
    .update({ display_name: displayName })
    .eq('id', id)
  if (error) throw error
}

export async function deleteTravelFile(id: string, fileUrl: string): Promise<void> {
  const supabase = createBrowserSupabase()
  const path = fileUrl.startsWith('http')
    ? fileUrl.split('/travel-files/')[1]
    : fileUrl
  await supabase.storage.from('travel-files').remove([path])
  const { error } = await supabase.from('travel_files').delete().eq('id', id)
  if (error) throw error
}

// ─── Storage upload (browser) ─────────────────────────────────────────────────

export async function uploadFile(
  file: File,
  clientId: string,
  category: string
): Promise<{ path: string; url: string }> {
  const supabase = createBrowserSupabase()
  const ext = file.name.split('.').pop()
  const path = `${clientId}/${category}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
  const { error } = await supabase.storage
    .from('travel-files')
    .upload(path, file, { upsert: false })
  if (error) throw error
  return { path, url: path }
}

export async function uploadCoverImage(file: File, clientId: string): Promise<string> {
  const supabase = createBrowserSupabase()
  const ext = file.name.split('.').pop()
  const path = `covers/${clientId}.${ext}`
  const { error } = await supabase.storage
    .from('travel-files')
    .upload(path, file, { upsert: true })
  if (error) throw error
  return path
}

// ─── Agency config (configuracoes_agencia) ────────────────────────────────────
// Table DDL (run once in Supabase SQL editor):
//   create table if not exists configuracoes_agencia (
//     id           text primary key,
//     agency_name  text not null default 'Agência',
//     logo_url     text,
//     primary_color text not null default '#0d2b22',
//     accent_color  text not null default '#c8f135',
//     timezone      text not null default 'America/Sao_Paulo',
//     language      text not null default 'pt-BR',
//     custom_domain text,
//     dark_mode     boolean not null default false,
//     updated_at    timestamptz default now()
//   );

export interface AgencyConfig {
  id: string
  agency_name: string
  logo_url: string | null
  primary_color: string
  accent_color: string
  timezone: string
  language: 'pt-BR' | 'en' | 'es'
  custom_domain: string | null
  dark_mode: boolean
  updated_at?: string
}

const AGENCY_CONFIG_ID = 'agency'

export async function getAgencyConfig(): Promise<AgencyConfig | null> {
  const supabase = createBrowserSupabase()
  const { data } = await supabase
    .from('configuracoes_agencia')
    .select('*')
    .eq('id', AGENCY_CONFIG_ID)
    .maybeSingle()
  return data ?? null
}

export async function upsertAgencyConfig(
  patch: Omit<AgencyConfig, 'id' | 'updated_at'>
): Promise<AgencyConfig> {
  const supabase = createBrowserSupabase()
  const { data, error } = await supabase
    .from('configuracoes_agencia')
    .upsert({ id: AGENCY_CONFIG_ID, ...patch })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function uploadAgencyLogo(file: File): Promise<string> {
  const supabase = createBrowserSupabase()
  const ext = file.name.split('.').pop() ?? 'png'
  const path = `agency/logo.${ext}`
  const { error } = await supabase.storage
    .from('travel-files')
    .upload(path, file, { upsert: true })
  if (error) throw error
  const { data } = supabase.storage.from('travel-files').getPublicUrl(path)
  return data.publicUrl
}
