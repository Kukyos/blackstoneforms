import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import type { ReactNode } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase, isSupabaseConfigured } from './supabase'
import { clearStoredPin, getStoredPinUser } from './pin'
import type { Profile } from './db/types'

type Phase =
  | 'boot'            // checking session
  | 'unconfigured'    // env vars missing
  | 'signed_out'      // no session
  | 'set_pin'         // signed in, no PIN set yet
  | 'locked'          // signed in, PIN set, app gated
  | 'unlocked'        // signed in, PIN entered (or admin in passwordless desktop flow)

interface AuthCtx {
  phase: Phase
  session: Session | null
  user: User | null
  profile: Profile | null
  signIn: (email: string, password: string) => Promise<{ error?: string }>
  signOut: () => Promise<void>
  unlock: () => void               // call after a successful PIN verify
  markPinSet: () => void           // call after setting PIN for the first time
  refreshProfile: () => Promise<void>
}

const Ctx = createContext<AuthCtx | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<Phase>('boot')
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)

  const loadProfile = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle()
    if (error) {
      console.error('profile load failed', error)
      return null
    }
    return data
  }, [])

  const refreshProfile = useCallback(async () => {
    if (!session?.user) return
    const p = await loadProfile(session.user.id)
    setProfile(p)
  }, [session, loadProfile])

  // Decide phase from current state
  const resolvePhase = useCallback(
    (sess: Session | null): Phase => {
      if (!isSupabaseConfigured) return 'unconfigured'
      if (!sess) return 'signed_out'
      const pinUser = getStoredPinUser()
      if (pinUser !== sess.user.id) return 'set_pin'
      return 'locked'
    },
    [],
  )

  useEffect(() => {
    let active = true
    if (!isSupabaseConfigured) {
      setPhase('unconfigured')
      return
    }

    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return
      const sess = data.session
      setSession(sess)
      if (sess) setProfile(await loadProfile(sess.user.id))
      setPhase(resolvePhase(sess))
    })

    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, sess) => {
      if (!active) return
      setSession(sess)
      if (sess) {
        const p = await loadProfile(sess.user.id)
        setProfile(p)
      } else {
        setProfile(null)
        clearStoredPin()
      }
      setPhase(resolvePhase(sess))
    })

    return () => {
      active = false
      sub.subscription.unsubscribe()
    }
  }, [loadProfile, resolvePhase])

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return { error: error.message }
    return {}
  }, [])

  const signOut = useCallback(async () => {
    clearStoredPin()
    await supabase.auth.signOut()
  }, [])

  const unlock = useCallback(() => setPhase('unlocked'), [])
  const markPinSet = useCallback(() => setPhase('unlocked'), [])

  const value = useMemo<AuthCtx>(
    () => ({
      phase,
      session,
      user: session?.user ?? null,
      profile,
      signIn,
      signOut,
      unlock,
      markPinSet,
      refreshProfile,
    }),
    [phase, session, profile, signIn, signOut, unlock, markPinSet, refreshProfile],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAuth() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
