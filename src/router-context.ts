import { createContext, useContext } from 'react'

export type RouterContextValue = {
  navigate: (to: string) => void
  pathname: string
  search: string
}

export const RouterContext = createContext<RouterContextValue | undefined>(undefined)

export function useRouter() {
  const ctx = useContext(RouterContext)
  if (!ctx) {
    throw new Error('useRouter must be used within Router')
  }
  return ctx
}
