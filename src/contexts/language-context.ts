import { createContext, useContext } from 'react'
import type { Lang } from '../i18n'

export type LanguageContextValue = {
  lang: Lang
  setLang: (lang: Lang) => void
}

export const LanguageContext = createContext<LanguageContextValue | undefined>(undefined)

export function useLang() {
  const ctx = useContext(LanguageContext)
  if (!ctx) {
    throw new Error('useLang must be used within LanguageProvider')
  }
  return ctx
}
