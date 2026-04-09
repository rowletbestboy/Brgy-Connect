import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { getSupabase, isSupabaseConfigured } from '../lib/supabase'
import type { Profile } from '../types/auth'

type AuthContextValue = {
  user: User | null
  session: Session | null
  profile: Profile | null
  authLoading: boolean
  isOfficial: boolean
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>
  signUp: (
    email: string,
    password: string,
    displayName?: string,
  ) => Promise<{ error: Error | null }>
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

function stubAuth(): AuthContextValue {
  return {
    user: null,
    session: null,
    profile: null,
    authLoading: false,
    isOfficial: false,
    signIn: async () => ({
      error: new Error('Supabase is not configured (.env.local).'),
    }),
    signUp: async () => ({
      error: new Error('Supabase is not configured (.env.local).'),
    }),
    signOut: async () => {},
    refreshProfile: async () => {},
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  if (!isSupabaseConfigured()) {
    return (
      <AuthContext.Provider value={stubAuth()}>{children}</AuthContext.Provider>
    )
  }

  return <AuthProviderLive>{children}</AuthProviderLive>
}

function AuthProviderLive({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [authLoading, setAuthLoading] = useState(true)

  const loadProfile = useCallback(async (userId: string) => {
    const sb = getSupabase()
    const { data, error } = await sb
      .from('profiles')
      .select('id, display_name, role, updated_at')
      .eq('id', userId)
      .maybeSingle()
    if (error) {
      console.error('[Auth] profile fetch', error)
      setProfile(null)
      return
    }
    setProfile(data as Profile | null)
  }, [])

  useEffect(() => {
    const sb = getSupabase()

    sb.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s)
      setAuthLoading(false)
      if (s?.user) void loadProfile(s.user.id)
    })

    const {
      data: { subscription },
    } = sb.auth.onAuthStateChange((_event, s) => {
      setSession(s)
      if (s?.user) void loadProfile(s.user.id)
      else setProfile(null)
    })

    return () => subscription.unsubscribe()
  }, [loadProfile])

  const refreshProfile = useCallback(async () => {
    const uid = session?.user?.id
    if (uid) await loadProfile(uid)
  }, [session?.user?.id, loadProfile])

  const signIn = useCallback(async (email: string, password: string) => {
    const sb = getSupabase()
    const { error } = await sb.auth.signInWithPassword({ email, password })
    return { error: error ? new Error(error.message) : null }
  }, [])

  const signUp = useCallback(
    async (email: string, password: string, displayName?: string) => {
      const sb = getSupabase()
      const { error } = await sb.auth.signUp({
        email,
        password,
        options: {
          data: {
            display_name: displayName?.trim() || undefined,
            full_name: displayName?.trim() || undefined,
          },
        },
      })
      return { error: error ? new Error(error.message) : null }
    },
    [],
  )

  const signOut = useCallback(async () => {
    const sb = getSupabase()
    await sb.auth.signOut()
    setProfile(null)
    setSession(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      session,
      profile,
      authLoading,
      isOfficial: profile?.role === 'official',
      signIn,
      signUp,
      signOut,
      refreshProfile,
    }),
    [
      session,
      profile,
      authLoading,
      signIn,
      signUp,
      signOut,
      refreshProfile,
    ],
  )

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components -- public hook
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
