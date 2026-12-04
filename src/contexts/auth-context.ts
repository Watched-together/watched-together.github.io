import { createContext, useContext } from 'react'
import type { Session } from '@supabase/supabase-js'
import type { AuthErrorCode } from '../services/authErrors'

export type AuthResult =
  | { ok: true; needsConfirmation?: boolean }
  | { ok: false; code: AuthErrorCode }

export type AuthContextValue = {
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

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return ctx
}
