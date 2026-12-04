import type { ReactNode } from 'react'
import { useLang } from '../contexts/language-context'
import { t } from '../i18n'

interface AuthShellProps {
  title: string
  subtitle: string
  children: ReactNode
  footer: ReactNode
}

const CHECK = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
)

const FEATURES = ['auth.featureSync', 'auth.featureLanguage', 'auth.featureCatalog']

export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  const { lang } = useLang()

  return (
    <article className="auth-card">
      <div className="auth-form-col">
        <div className="auth-brand">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" fill="currentColor" stroke="none" />
            </svg>
          </span>
          <span className="brand-text">
            Watched <span className="brand-accent">Together</span>
          </span>
        </div>

        <h1 className="auth-title">{title}</h1>
        <p className="auth-subtitle">{subtitle}</p>

        {children}

        <div className="auth-switch">{footer}</div>
      </div>

      <aside className="auth-aside" aria-hidden="true">
        <div className="auth-aside-glow" />
        <span className="auth-aside-eyebrow">{t(lang, 'appName')}</span>
        <h2>{t(lang, 'auth.asideTitle')}</h2>
        <p>{t(lang, 'auth.asideText')}</p>
        <ul className="auth-features">
          {FEATURES.map((key) => (
            <li key={key}>
              {CHECK}
              <span>{t(lang, key)}</span>
            </li>
          ))}
        </ul>
        <div className="auth-aside-art" aria-hidden="true">
          <span className="auth-aside-disc" />
          <span className="auth-aside-disc" />
          <span className="auth-aside-play">
            <svg viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" fill="currentColor" />
            </svg>
          </span>
        </div>
      </aside>
    </article>
  )
}
