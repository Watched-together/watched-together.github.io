import { useState } from 'react'
import { useAuth } from '../contexts/auth-context'
import { isValidEmail } from '../services/authValidation'
import { supabase } from '../services/supabase'
import { useLang } from '../contexts/language-context'
import { t } from '../i18n'
import { useRouter } from '../router-context'

export function User() {
  const { lang } = useLang()
  const { navigate } = useRouter()
  const { session, displayName, email, signOut } = useAuth()
  const initial = (displayName || email || '?').trim().charAt(0).toUpperCase()
  const [friendEmail, setFriendEmail] = useState('')
  const [addingFriend, setAddingFriend] = useState(false)
  const [friendRoomSlug, setFriendRoomSlug] = useState<string | null>(null)

  return (
    <div className="user-panel">
      <div className="user-panel-background">
        <img src={"https://artworks.thetvdb.com/banners/images/missing/series.jpg"} />
        <section className="section user-panel-body">
          <div className="page-head">
            <h1>{t(lang, 'user.title')}</h1>
            <p className="muted">{t(lang, 'user.subtitle')}</p>
          </div>
        {session ? (
          <>
            <div className="user-base-info">
              <div className="user-card">
                <div className="user-card-avatar" aria-hidden="true">
                  {initial}
                </div>
                <div className="user-card-info">
                  <h2>{displayName}</h2>
                  {email && <p className="muted">{email}</p>}
                </div>
                <button
                  className="btn btn-outline"
                  type="button"
                  onClick={() => {
                    void signOut()
                    navigate('/login')
                  }}
                >
                  {t(lang, 'auth.signOut')}
                </button>
              </div>

              <div className="user-friends-list">
                <h2>{t(lang, 'user.friendsList')}</h2>
                
              </div>

              <div className="user-friend-add">
                <h2>{t(lang, 'user.addFriendTitle')}</h2>
                <p className="muted">{t(lang, 'user.addFriendHint')}</p>
                <form
                  className="user-friend-form"
                  onSubmit={async (e) => {
                    e.preventDefault()
                    const value = friendEmail.trim()
                    if (!supabase || !isValidEmail(value)) return
                    setAddingFriend(true)
                    const { data, error } = await supabase.functions.invoke('rooms', {
                      body: { action: 'create', friendEmail: value },
                    })
                    setAddingFriend(false)
                    if (error || !data) {
                      setFriendRoomSlug(null)
                      return
                    }
                    const room = (data as { room?: { slug?: string } }).room
                    if (room?.slug) setFriendRoomSlug(room.slug)
                  }}
                >
                  <input
                    className="search-input"
                    type="email"
                    value={friendEmail}
                    onChange={(e) => setFriendEmail(e.target.value)}
                    placeholder={t(lang, 'user.friendEmailPlaceholder')}
                    aria-label={t(lang, 'user.friendEmailPlaceholder')}
                  />
                  <button className="btn btn-primary" type="submit" disabled={addingFriend}>
                    {t(lang, 'user.addFriendAction')}
                  </button>
                </form>
                {friendRoomSlug && <p className="muted">{t(lang, 'user.friendAdded')}</p>}
              </div>
            </div>
              <div className="user-lists">
                <section className="section user-list">
                  <div className="section-header">
                    <h2>{t(lang, 'user.toWatchTitle')}</h2>
                  </div>
                  <div className="empty">
                    <h2>{t(lang, 'user.emptyToWatch')}</h2>
                    <p>{t(lang, 'user.emptyToWatchHint')}</p>
                  </div>
                </section>

                <section className="section user-list">
                  <div className="section-header">
                    <h2>{t(lang, 'user.watchedTitle')}</h2>
                  </div>
                  <div className="empty">
                    <h2>{t(lang, 'user.emptyWatched')}</h2>
                    <p>{t(lang, 'user.emptyWatchedHint')}</p>
                  </div>
                </section>

                <section className="section user-list">
                  <div className="section-header">
                    <h2>{t(lang, 'user.sharedTitle')}</h2>
                  </div>
                  <div className="empty">
                    <h2>{t(lang, 'user.emptyShared')}</h2>
                    <p>{t(lang, 'user.emptySharedHint')}</p>
                  </div>
                </section>
              </div>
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
