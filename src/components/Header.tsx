import { useState } from 'react'
import { useAuth } from '../contexts/auth-context'
import { useLang } from '../contexts/language-context'
import { t } from '../i18n'
import { LanguageToggle } from './LanguageToggle'
import { ThemeToggle } from './ThemeToggle'

const MENU_ICON = (
  <svg viewBox="0 0 24 24">
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="18" x2="21" y2="18" />
  </svg>
)

const SEARCH_ICON = (
  <svg viewBox="0 0 24 24" className="search-icon">
    <circle cx="11" cy="11" r="8" />
    <path d="M21 21l-4.3-4.3" />
  </svg>
)

export interface HeaderProps {
  navigate: (to: string) => void
  onMenu: () => void
}

export function Header({ navigate, onMenu }: HeaderProps) {
  const { lang } = useLang()
  const { session, displayName, email, signOut } = useAuth()
  const [query, setQuery] = useState('')
  const initial = (displayName || email || '?').trim().charAt(0).toUpperCase()

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const q = query.trim()
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search')
  }

  return (
    <header className="app-header">
      <div className="app-header-left">
        <button
          type="button"
          className="icon-btn menu-btn"
          onClick={onMenu}
          aria-label={t(lang, 'actions.menu')}
        >
          {MENU_ICON}
        </button>
        <button
          type="button"
          className="brand"
          onClick={() => navigate('/')}
          aria-label={t(lang, 'appName')}
        >
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" fill="currentColor" stroke="none" />
            </svg>
          </span>
          <span className="brand-text">
            Watched <span className="brand-accent">Together</span>
          </span>
        </button>
      </div>

      <div className="app-header-center">
        <form className="search-wrap" role="search" onSubmit={submit}>
          {SEARCH_ICON}
          <input
            className="search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(lang, 'actions.search')}
            aria-label={t(lang, 'actions.search')}
          />
        </form>
      </div>

      <div className="app-header-actions">
        <LanguageToggle />
        <ThemeToggle />
        {session ? (
          <div className="user-menu">
            <span className="avatar" title={email ?? undefined} aria-hidden="true">
              {initial}
            </span>
            <span className="user-name" title={email ?? undefined}>
              {displayName}
            </span>
            <button
              type="button"
              className="icon-btn"
              aria-label={t(lang, 'auth.signOut')}
              title={t(lang, 'auth.signOut')}
              onClick={() => void signOut()}
            >
              <svg viewBox="0 0 24 24">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <path d="M16 17l5-5-5-5" />
                <path d="M21 12H9" />
              </svg>
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="btn btn-primary btn-sm header-login"
            onClick={() => navigate('/login')}
          >
            {t(lang, 'auth.loginAction')}
          </button>
        )}
      </div>
    </header>
  )
}
