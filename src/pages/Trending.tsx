import { CardSkeleton } from '../components/CardSkeleton'
import { ShowCard } from '../components/ShowCard'
import { useLang } from '../contexts/language-context'
import { usePopular } from '../hooks/usePopular'
import { t } from '../i18n'

export function Trending() {
  const { lang } = useLang()
  const { shows, loading, error, reload } = usePopular()

  return (
    <section className="section">
      <div className="page-head">
        <h1>{t(lang, 'trending.title')}</h1>
        <p className="muted">{t(lang, 'trending.subtitle')}</p>
      </div>

      {error ? (
        <div className="empty" role="alert">
          <p>{error}</p>
          <button className="btn btn-outline" onClick={() => reload()}>
            {t(lang, 'common.tryAgain')}
          </button>
        </div>
      ) : loading && shows.length === 0 ? (
        <CardSkeleton count={18} />
      ) : (
        <div className="card-grid">
          {shows.map((show) => (
            <ShowCard key={`${show.type}-${show.id}`} show={show} />
          ))}
        </div>
      )}
    </section>
  )
}
