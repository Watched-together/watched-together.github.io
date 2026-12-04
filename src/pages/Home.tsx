import { useState } from 'react'
import { CardSkeleton } from '../components/CardSkeleton'
import { ShowCard } from '../components/ShowCard'
import { useLang } from '../contexts/language-context'
import { usePopular } from '../hooks/usePopular'
import { t } from '../i18n'
import { useRouter } from '../router-context'

const FALLBACK_POSTER = 'https://artworks.thetvdb.com/banners/images/missing/series.jpg'

const SEARCH_ICON = (
  <svg className="search-icon" viewBox="0 0 24 24">
    <circle cx="11" cy="11" r="8" />
    <path d="M21 21l-4.3-4.3" />
  </svg>
)

export function Home() {
  const { navigate } = useRouter()
  const { lang } = useLang()
  const { shows, loading, error, reload } = usePopular()
  const [query, setQuery] = useState('')
  const topShows = shows.slice(0, 5)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const q = query.trim()
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search')
  }

  return (
    <>
      <section className={`hero${topShows.length > 0 ? ' hero-has-collage' : ''}`}>
        {topShows.length > 0 && (
          <>
            <div className="hero-collage" aria-hidden="true">
              {topShows.map((show) => (
                <div className="hero-collage-item" key={`${show.type}-${show.id}`}>
                  <img src={show.poster ?? FALLBACK_POSTER} alt="" loading="eager" />
                </div>
              ))}
            </div>
            <div className="hero-collage-overlay" aria-hidden="true" />
          </>
        )}
        <div className="hero-inner">
          <span className="hero-eyebrow">{t(lang, 'home.eyebrow')}</span>
          <h1 className="hero-title">{t(lang, 'home.title')}</h1>
          <p className="hero-subtitle">{t(lang, 'home.subtitle')}</p>
          <form className="hero-search" role="search" onSubmit={submit}>
            <div className="hero-field">
              {SEARCH_ICON}
              <input
                className="search-input"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t(lang, 'home.searchPlaceholder')}
                aria-label={t(lang, 'home.searchPlaceholder')}
              />
            </div>
            <button className="btn btn-primary" type="submit">
              {t(lang, 'actions.search')}
            </button>
          </form>
        </div>
      </section>

      <section className="section">
        <div className="section-header">
          <h2>{t(lang, 'home.popular')}</h2>
          <button type="button" className="link-btn" onClick={() => navigate('/trending')}>
            {t(lang, 'actions.seeAll')}
          </button>
        </div>

        {error ? (
          <div className="empty" role="alert">
            <p>{error}</p>
            <button className="btn btn-outline" onClick={() => reload()}>
              {t(lang, 'common.tryAgain')}
            </button>
          </div>
        ) : loading && shows.length === 0 ? (
          <CardSkeleton count={12} />
        ) : (
          <div className="card-grid">
            {shows.map((show) => (
              <ShowCard key={`${show.type}-${show.id}`} show={show} />
            ))}
          </div>
        )}
      </section>
    </>
  )
}
