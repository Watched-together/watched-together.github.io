import { useAuth } from '../contexts/auth-context'
import { useLang } from '../contexts/language-context'
import { t } from '../i18n'
import { useRouter } from '../router-context'

export function Watchlist() {
  const { lang } = useLang()
  const { navigate } = useRouter()
  const { session } = useAuth()

  return (
    <section className="section">
      <div className="page-head">
        <h1>{t(lang, 'watchlist.title')}</h1>
        <p className="muted">{t(lang, 'watchlist.subtitle')}</p>
      </div>

      <div className="empty">
        <div className="empty-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" />
          </svg>
        </div>
        <h2>{t(lang, session ? 'watchlist.empty' : 'watchlist.signInTitle')}</h2>
        <p>{t(lang, session ? 'watchlist.emptyHint' : 'watchlist.signInHint')}</p>
        {!session && (
          <button className="btn btn-primary" type="button" onClick={() => navigate('/login')}>
            {t(lang, 'auth.loginAction')}
          </button>
        )}
      </div>
    </section>
  )
}
