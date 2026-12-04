import { useEffect, useState } from 'react'
import { useAuth } from '../contexts/auth-context'
import { supabase } from '../services/supabase'
import { useLang } from '../contexts/language-context'
import { t } from '../i18n'
import { useRouter } from '../router-context'

const FALLBACK_BACKGROUND = 'https://artworks.thetvdb.com/banners/images/missing/series.jpg'

function isImageUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

export function Settings() {
  const { lang } = useLang()
  const { navigate } = useRouter()
  const { session, displayName } = useAuth()
  const [displayNameInput, setDisplayNameInput] = useState(displayName || '')
  const [savingName, setSavingName] = useState(false)
  const [saved, setSaved] = useState(false)
  const [avatarUrl, setAvatarUrl] = useState('')
  const [avatarUrlInput, setAvatarUrlInput] = useState('')
  const [savingAvatar, setSavingAvatar] = useState(false)

  useEffect(() => {
    if (!session) return
    let active = true
    const client = supabase
    if (!client) return
    void (async () => {
      const { data } = await client.functions.invoke('users', {
        body: { action: 'me' },
      })
      if (!active || !data) return
      const profile = (data as { profile?: Record<string, unknown> }).profile ?? {}
      if (typeof profile.display_name === 'string') {
        setDisplayNameInput(profile.display_name)
      }
      if (typeof profile.avatar_url === 'string') {
        setAvatarUrl(profile.avatar_url)
        setAvatarUrlInput(profile.avatar_url)
      }
    })()
    return () => {
      active = false
    }
  }, [session])

  const saveDisplayName = async () => {
    const value = displayNameInput.trim()
    if (!value || !supabase) return
    setSavingName(true)
    const { error } = await supabase.functions.invoke('users', {
      body: { action: 'update', displayName: value },
    })
    setSavingName(false)
    if (error) return
    setSaved(true)
    window.setTimeout(() => setSaved(false), 2500)
  }

  const saveAvatar = async () => {
    const value = avatarUrlInput.trim()
    if (!supabase || !isImageUrl(value)) return
    setSavingAvatar(true)
    const { error } = await supabase.functions.invoke('users', {
      body: { action: 'update', avatarUrl: value },
    })
    setSavingAvatar(false)
    if (error) return
    setAvatarUrl(value)
  }

  return (
    <div className="user-panel">
      <div className="user-panel-background">
        <img src={FALLBACK_BACKGROUND} alt="" />
        <section className="section user-panel-body">
          <div className="page-head">
            <h1>{t(lang, 'settings.title')}</h1>
            <p className="muted">{t(lang, 'settings.subtitle')}</p>
          </div>

          {session ? (
            <>
              <section className="section">
                <div className="section-header">
                  <h2>{t(lang, 'settings.displayName')}</h2>
                </div>
                <div className="user-settings-row">
                  <input
                    className="search-input"
                    type="text"
                    value={displayNameInput}
                    onChange={(e) => setDisplayNameInput(e.target.value)}
                    placeholder={t(lang, 'settings.displayName')}
                  />
                  <button
                    className="btn btn-primary"
                    type="button"
                    disabled={savingName || !displayNameInput.trim()}
                    onClick={() => void saveDisplayName()}
                  >
                    {t(lang, 'settings.save')}
                  </button>
                </div>
                {saved && <p className="muted">{t(lang, 'settings.saved')}</p>}
              </section>

              <section className="section">
                <div className="section-header">
                  <h2>{t(lang, 'settings.avatarTitle')}</h2>
                </div>
                <p className="muted">{t(lang, 'settings.avatarHint')}</p>
                <div className="user-friend-form">
                  <input
                    className="search-input"
                    type="url"
                    value={avatarUrlInput}
                    onChange={(e) => setAvatarUrlInput(e.target.value)}
                    placeholder={t(lang, 'settings.avatarUrlPlaceholder')}
                    aria-label={t(lang, 'settings.avatarUrlPlaceholder')}
                  />
                  <button
                    className="btn btn-primary"
                    type="button"
                    disabled={savingAvatar || !isImageUrl(avatarUrlInput.trim())}
                    onClick={() => void saveAvatar()}
                  >
                    {t(lang, 'settings.save')}
                  </button>
                </div>
                {avatarUrl && <p className="muted">{avatarUrl}</p>}
              </section>
            </>
          ) : (
            <div className="empty">
              <div className="empty-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v-2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </div>
              <h2>{t(lang, 'watchlist.signInTitle')}</h2>
              <p>{t(lang, 'watchlist.signInHint')}</p>
              <button className="btn btn-primary" type="button" onClick={() => navigate('/login')}>
                {t(lang, 'auth.loginAction')}
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
