import 'server-only'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import type { Client, TravelFile } from './supabase'

// ─── Server Supabase client ───────────────────────────────────────────────────

async function createServerSupabase() {
  const cookieStore = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Server Component — cookies can't be set here, handled by proxy
          }
        },
      },
    }
  )
}

// ─── Signed URL helper (server) ──────────────────────────────────────────────

const SIGNED_URL_EXPIRY = 604800 // 7 days in seconds

export async function getSignedUrl(fileUrl: string): Promise<string> {
  const supabase = await createServerSupabase()
  const path = fileUrl.startsWith('http')
    ? fileUrl.split('/travel-files/')[1]
    : fileUrl
  const { data, error } = await supabase.storage
    .from('travel-files')
    .createSignedUrl(path, SIGNED_URL_EXPIRY)
  if (error || !data) return fileUrl
  return data.signedUrl
}

// ─── Server queries ───────────────────────────────────────────────────────────

export async function getClients(): Promise<Client[]> {
  const supabase = await createServerSupabase()
  const { data, error } = await supabase
    .from('clients')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function getClientById(id: string): Promise<Client | null> {
  const supabase = await createServerSupabase()
  const { data, error } = await supabase
    .from('clients')
    .select('*')
    .eq('id', id)
    .single()
  if (error) return null
  return data
}

export async function getClientBySlug(slug: string): Promise<Client | null> {
  const supabase = await createServerSupabase()
  const { data, error } = await supabase
    .from('clients')
    .select('*')
    .eq('slug', slug)
    .eq('active', true)
    .single()
  if (error) return null
  return data
}

export async function getFilesByClient(clientId: string): Promise<TravelFile[]> {
  const supabase = await createServerSupabase()
  const { data, error } = await supabase
    .from('travel_files')
    .select('*')
    .eq('client_id', clientId)
    .order('created_at', { ascending: true })
  if (error) throw error
  return data ?? []
}
