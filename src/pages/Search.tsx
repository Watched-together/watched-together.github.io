import { useEffect, useState } from 'react'
import { CardSkeleton } from '../components/CardSkeleton'
import { ShowCard } from '../components/ShowCard'
import { useLang } from '../contexts/language-context'
import { t } from '../i18n'
import { useRouter } from '../router-context'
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
  const trimmedQuery = urlQuery.trim()

  const [draft, setDraft] = useState({ value: urlQuery, base: search })
  const [results, setResults] = useState<{ query: string; shows: TvdbShow[] } | null>(null)
  const [failedQuery, setFailedQuery] = useState<string | null>(null)
  const [retryId, setRetryId] = useState(0)

  const query = draft.base === search ? draft.value : urlQuery
  const shows = results?.query === trimmedQuery ? results.shows : []
  const failed = failedQuery === trimmedQuery
  const loading =
    Boolean(trimmedQuery) && results?.query !== trimmedQuery && !failed

  useEffect(() => {
    if (!trimmedQuery) return

    let active = true
    tvdb
      .search(trimmedQuery)
      .then((data) => {
        if (!active) return
        setResults({ query: trimmedQuery, shows: data })
        setFailedQuery(null)
      })
      .catch(() => {
        if (active) setFailedQuery(trimmedQuery)
      })

    return () => {
      active = false
    }
  }, [trimmedQuery, retryId])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const q = query.trim()
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search')
  }

  const retry = () => {
    setFailedQuery(null)
    setRetryId((id) => id + 1)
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
            onChange={(e) => setDraft({ value: e.target.value, base: search })}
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
          <button className="btn btn-outline" onClick={retry}>
            {t(lang, 'common.tryAgain')}
          </button>
        </div>
      ) : !trimmedQuery ? (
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
