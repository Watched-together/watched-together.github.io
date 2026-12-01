import { useEffect, useState } from 'react'
import { CardSkeleton } from '../components/CardSkeleton'
import { ShowCard } from '../components/ShowCard'
import { useLang } from '../contexts/LanguageContext'
import { t } from '../i18n'
import { useRouter } from '../router'
import { tvdb, type TvdbShow } from '../services/tvdb'

const SEARCH_ICON = (
  <svg className="search-icon" viewBox="0 0 24 24">
    <circle cx="11" cy="11" r="8" />
    <path d="M21 21l-4.3-4.3" />
  </svg>
)

export function Search() {
  const { navigate, search } = useRouter()
  const { lang } = useLang()
  const urlQuery = new URLSearchParams(search).get('q') ?? ''

  const [query, setQuery] = useState(urlQuery)
  const [shows, setShows] = useState<TvdbShow[]>([])
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const q = new URLSearchParams(search).get('q') ?? ''
    setQuery(q)

    if (!q.trim()) {
      setShows([])
      setFailed(false)
      setLoading(false)
      return
    }

    let active = true
    setLoading(true)
    setFailed(false)
    tvdb
      .search(q.trim())
      .then((data) => {
        if (active) setShows(data)
      })
      .catch(() => {
        if (active) setFailed(true)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [search])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const q = query.trim()
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search')
  }

  return (
    <section className="section">
      <div className="page-head">
        <h1>{t(lang, 'search.title')}</h1>
      </div>

      <form className="hero-search" role="search" onSubmit={submit}>
        <div className="hero-field">
          {SEARCH_ICON}
          <input
            className="search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(lang, 'search.placeholder')}
            aria-label={t(lang, 'search.placeholder')}
            autoFocus
          />
        </div>
        <button className="btn btn-primary" type="submit">
          {t(lang, 'actions.search')}
        </button>
      </form>

      {failed ? (
        <div className="empty" role="alert">
          <p>{t(lang, 'common.error')}</p>
          <button className="btn btn-outline" onClick={() => navigate(`/search?q=${encodeURIComponent(urlQuery)}`)}>
            {t(lang, 'common.tryAgain')}
          </button>
        </div>
      ) : !urlQuery.trim() ? (
        <p className="muted search-hint">{t(lang, 'search.hint')}</p>
      ) : loading && shows.length === 0 ? (
        <CardSkeleton count={12} />
      ) : shows.length === 0 ? (
        <div className="empty">
          <p>{t(lang, 'search.noResults')}</p>
        </div>
      ) : (
        <>
          <div className="section-header">
            <h2>{t(lang, 'search.resultsFor', { query: urlQuery })}</h2>
          </div>
          <div className="card-grid">
            {shows.map((show) => (
              <ShowCard key={`${show.type}-${show.id}`} show={show} />
            ))}
          </div>
        </>
      )}
    </section>
  )
}
