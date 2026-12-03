import type { ReactElement } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useLang } from '../contexts/LanguageContext'
import { t } from '../i18n'

const HOME_ICON = (
  <svg viewBox="0 0 24 24">
    <path d="M3 10.5 12 3l9 7.5" />
    <path d="M5 9.5V21h14V9.5" />
  </svg>
)
const TRENDING_ICON = (
  <svg viewBox="0 0 24 24">
    <path d="M3 17l6-6 4 4 8-8" />
    <path d="M17 7h4v4" />
  </svg>
)
const SEARCH_ICON = (
  <svg viewBox="0 0 24 24">
    <circle cx="11" cy="11" r="8" />
    <path d="M21 21l-4.3-4.3" />
  </svg>
)
const WATCHLIST_ICON = (
  <svg viewBox="0 0 24 24">
    <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" />
  </svg>
)
const USER_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v-2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
)

const SETTINGS_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3" />
    <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.8 4.8l-2.1 2.1M6.3 17.7l-2.1 2.1" />
  </svg>
)

interface NavLink {
  path: string
  labelKey: string
  icon: ReactElement
}

const PRIMARY_LINKS: NavLink[] = [
  { path: '/', labelKey: 'nav.home', icon: HOME_ICON },
  { path: '/trending', labelKey: 'nav.trending', icon: TRENDING_ICON },
  { path: '/search', labelKey: 'nav.search', icon: SEARCH_ICON },
]

const SECONDARY_LINKS: NavLink[] = [
  { path: '/watchlist', labelKey: 'nav.watchlist', icon: WATCHLIST_ICON },
  { path: '/user', labelKey: 'nav.user', icon: USER_ICON },
  { path: '/settings', labelKey: 'nav.settings', icon: SETTINGS_ICON },
]

export interface SidebarProps {
  navigate: (to: string) => void
  current: string
  open: boolean
  onClose: () => void
}

export function Sidebar({ navigate, current, open, onClose }: SidebarProps) {
  const { lang } = useLang()
  const { session, displayName, email, signOut } = useAuth()
  const initial = (displayName || email || '?').trim().charAt(0).toUpperCase()

  const go = (path: string) => {
    navigate(path)
    onClose()
  }

  const renderLink = (link: NavLink) => {
    const active = current === link.path
    return (
      <button
        key={link.path}
        type="button"
        className={`nav-item${active ? ' active' : ''}`}
        aria-current={active ? 'page' : undefined}
        onClick={() => go(link.path)}
      >
        {link.icon}
        <span>{t(lang, link.labelKey)}</span>
      </button>
    )
  }

  return (
    <aside className={`app-sidebar${open ? ' open' : ''}`} aria-label="Main navigation">
      <div className="nav-caption">{t(lang, 'nav.home')}</div>
      <nav className="nav">{PRIMARY_LINKS.map(renderLink)}</nav>
      <div className="nav-divider" />
      <div className="nav-caption">{t(lang, 'nav.watchlist')}</div>
      <nav className="nav">{SECONDARY_LINKS.map(renderLink)}</nav>

      <div className="sidebar-auth">
        {session ? (
          <>
            <div className="sidebar-user">
              <span className="avatar" aria-hidden="true">
                {initial}
              </span>
              <div className="sidebar-user-info">
                <span className="sidebar-user-label">{t(lang, 'auth.signedInAs')}</span>
                <span className="sidebar-user-email" title={email ?? undefined}>
                  {displayName}
                </span>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-outline btn-sm btn-block"
              onClick={() => {
                void signOut()
                onClose()
              }}
            >
              {t(lang, 'auth.signOut')}
            </button>
          </>
        ) : (
          <>
            <span className="sidebar-auth-title">{t(lang, 'auth.guestTitle')}</span>
            <p className="sidebar-auth-text">{t(lang, 'auth.guestText')}</p>
            <button
              type="button"
              className="btn btn-primary btn-sm btn-block"
              onClick={() => go('/login')}
            >
              {t(lang, 'auth.loginAction')}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm btn-block"
              onClick={() => go('/register')}
            >
              {t(lang, 'auth.createAccount')}
            </button>
          </>
        )}
      </div>

      <div className="sidebar-foot">
        <span>Watched Together</span>
        <span className="sidebar-foot-dot">·</span>
        <span>TheTVDB</span>
      </div>
    </aside>
  )
}
