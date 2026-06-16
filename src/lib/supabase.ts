import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

function isReal(v: string | undefined): v is string {
  if (!v) return false
  // Treat the values shipped in .env.example as "not configured"
  if (v.includes('YOUR-PROJECT-REF') || v.includes('YOUR-PUBLIC-ANON-KEY')) return false
  return true
}

export const isSupabaseConfigured = isReal(url) && isReal(anon)

// In dev, if env vars are missing, we still build a client against a dummy URL
// so the app boots and the user sees a configuration banner instead of a crash.
export const supabase = createClient(
  url ?? 'https://placeholder.supabase.co',
  anon ?? 'placeholder-anon-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
      storageKey: 'blackstone.formfill.auth',
    },
    realtime: {
      params: { eventsPerSecond: 5 },
    },
  },
)
