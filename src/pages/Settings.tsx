import { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../services/supabase'
import { useLang } from '../contexts/LanguageContext'
import { t } from '../i18n'
import { useRouter } from '../router'

export function Settings() {
  const { lang } = useLang()
  const { navigate } = useRouter()
  const { session, displayName, email } = useAuth()
  const [displayNameInput, setDisplayNameInput] = useState(displayName || '')
  const [savingName, setSavingName] = useState(false)
  const [saved, setSaved] = useState(false)
  const [avatarUrl, setAvatarUrl] = useState('')
  const [backgroundUrl, setBackgroundUrl] = useState<string | null>(null)
  const [backgroundFile, setBackgroundFile] = useState<File | null>(null)
  const [uploadingBackground, setUploadingBackground] = useState(false)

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
      }
      if (typeof profile.background_url === 'string') {
        setBackgroundUrl(profile.background_url)
      }
    })()
    return () => {
      active = false
    }
  }, [session, supabase])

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

  const changeAvatar = async () => {
    if (!supabase) return
    const url =
      'https://i.pravatar.cc/150?u=' + encodeURIComponent(email || displayName || 'user')
    const { error } = await supabase.functions.invoke('users', {
      body: { action: 'update', avatarUrl: url },
    })
    if (error) return
    setAvatarUrl(url)
  }

  const uploadBackground = async () => {
    if (!backgroundFile || !supabase) return
    setUploadingBackground(true)
    const path = `${session?.user.id ?? 'user'}/${Date.now()}-${backgroundFile.name}`
    const { data, error } = await supabase.storage.from('user-assets').upload(
      path,
      backgroundFile,
    )
    setUploadingBackground(false)
    if (error || !data) return
    const { data: publicData } = supabase.storage.from('user-assets').getPublicUrl(
      path,
    )
    const url = publicData?.publicUrl ?? null
    if (url) {
      setBackgroundUrl(url)
      const { error: updateError } = await supabase.functions.invoke('users', {
        body: { action: 'update', backgroundUrl: url },
      })
      if (updateError) console.error(updateError)
    }
  }

  const panelStyle = backgroundUrl
    ? {
        backgroundImage: `url(${backgroundUrl})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }
    : undefined

  return (
    <section className="section">
      <div className="page-head">
        <h1>{t(lang, 'settings.title')}</h1>
        <p className="muted">{t(lang, 'settings.subtitle')}</p>
      </div>

      {session ? (
        <article className="user-panel" style={panelStyle}>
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
            <div className="user-settings-row">
              <p className="muted">{t(lang, 'settings.avatarHint')}</p>
              <button className="btn btn-outline" type="button" onClick={() => void changeAvatar()}>
                {t(lang, 'settings.changeAvatar')}
              </button>
            </div>
            {avatarUrl && <p className="muted">{avatarUrl}</p>}
          </section>

          <section className="section">
            <div className="section-header">
              <h2>{t(lang, 'settings.backgroundTitle')}</h2>
            </div>
            <div className="user-settings-row">
              <p className="muted">{t(lang, 'settings.backgroundHint')}</p>
              <input
                className="user-background-input"
                type="file"
                accept="image/*"
                onChange={(e) => setBackgroundFile(e.target.files?.[0] ?? null)}
              />
            </div>
            <button
              className="btn btn-primary"
              type="button"
              disabled={!backgroundFile || uploadingBackground}
              onClick={() => void uploadBackground()}
            >
              {t(lang, 'settings.backgroundUploadAction')}
            </button>
            {backgroundUrl && <p className="muted">{backgroundUrl}</p>}
          </section>
        </article>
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
  )
}
