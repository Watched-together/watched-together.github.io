import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { authErrorCode, type AuthErrorCode } from '../services/authErrors'
import { isSupabaseConfigured, supabase } from '../services/supabase'

export type AuthResult =
  | { ok: true; needsConfirmation?: boolean }
  | { ok: false; code: AuthErrorCode }

type AuthContextValue = {
  session: Session | null
  loading: boolean
  configured: boolean
  displayName: string
  email: string | null
  signIn: (email: string, password: string) => Promise<AuthResult>
  signUp: (email: string, password: string) => Promise<AuthResult>
  signOut: () => Promise<void>
  updateProfile: (displayName?: string, avatarUrl?: string) => Promise<{ ok: true } | { ok: false; code: AuthErrorCode }>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(isSupabaseConfigured)

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return
    }

    let active = true
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (active) setSession(data.session)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
    })

    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [])

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    if (!supabase) return { ok: false, code: 'notConfigured' }

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })

    if (error) return { ok: false, code: authErrorCode(error.message) }
    return { ok: true }
  }, [])

  const signUp = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    if (!supabase) return { ok: false, code: 'notConfigured' }

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    })

    if (error) return { ok: false, code: authErrorCode(error.message) }
    return { ok: true, needsConfirmation: !data.session }
  }, [])

  const signOut = useCallback(async () => {
    if (!supabase) return
    await supabase.auth.signOut()
  }, [])

  const updateProfile = useCallback(
    async (displayName?: string, avatarUrl?: string) => {
      if (!supabase) return { ok: false as const, code: 'notConfigured' as const }
      const data: Record<string, unknown> = {}
      if (displayName !== undefined) data.display_name = displayName
      if (avatarUrl !== undefined) data.avatar_url = avatarUrl
      const { error } = await supabase.auth.updateUser({ data })
      if (error) return { ok: false as const, code: 'generic' as const }
      return { ok: true as const }
    },
    [],
  )

  const value = useMemo<AuthContextValue>(() => {
    const metadata = session?.user.user_metadata as Record<string, unknown> | undefined
    const metaName = typeof metadata?.display_name === 'string' ? metadata.display_name : ''
    const email = session?.user.email ?? null
    const fallback = email ? email.split('@')[0] : ''

    return {
      session,
      loading,
      configured: isSupabaseConfigured,
      displayName: metaName || fallback,
      email,
      signIn,
      signUp,
      signOut,
      updateProfile,
    }
  }, [session, loading, signIn, signUp, signOut, updateProfile])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return ctx
}
