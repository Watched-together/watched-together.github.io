import { useEffect, useState } from 'react'
import { useLang } from '../contexts/LanguageContext'
import { localizeStatus, t } from '../i18n'
import { useRouter } from '../router'
import {
  localizeOverview,
  localizeTitle,
  tvdb,
  type MediaType,
  type TvdbShow,
} from '../services/tvdb'

export function Show() {
  const { pathname, search, navigate } = useRouter()
  const { lang } = useLang()
  const id = pathname.split('/').pop() ?? ''
  const type = ((new URLSearchParams(search).get('type') as MediaType) || 'series') as MediaType

  const [show, setShow] = useState<TvdbShow | null>(null)
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    setFailed(false)
    tvdb
      .getShow(id, type, lang)
      .then((data) => {
        if (!active) return
        setShow(data)
        if (!data) setFailed(true)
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
  }, [id, type, lang])

  if (loading) {
    return <div className="empty">{t(lang, 'common.loading')}</div>
  }

  if (failed || !show) {
    return (
      <div className="empty" role="alert">
        <p>{t(lang, 'show.notFound')}</p>
        <button className="btn btn-outline" onClick={() => navigate('/')}>
          {t(lang, 'show.back')}
        </button>
      </div>
    )
  }

  const title = localizeTitle(show, lang)
  const overview = localizeOverview(show, lang)

  return (
    <article className="detail">
      <div className="detail-poster">
        {show.poster ? (
          <img src={show.poster} alt={title} />
        ) : (
          <div className="poster-fallback" aria-hidden="true">
            <span>WT</span>
          </div>
        )}
      <div className="detail-body">
        <div className="detail-header">        
          <div className="detail-info">
            <h1>{title}</h1>
            {title !== show.name && <p className="detail-original">{show.name}</p>}

            <div className="detail-meta">
              <span className="chip">{t(lang, show.type === 'movie' ? 'show.movie' : 'show.series')}</span>
              {show.year && <span className="chip">{show.year}</span>}
              {show.status && <span className="chip">{localizeStatus(lang, show.status)}</span>}
              {show.runtime ? <span className="chip">{show.runtime} min</span> : null}
            </div>
          </div>
          <button type="button" className="link-btn detail-back" onClick={() => window.history.back()}>
            <span aria-hidden="true">←</span> {t(lang, 'show.back')}
          </button>
        </div>
          {overview && (
            <>
              <h2>{t(lang, 'show.overview')}</h2>
              <p className="detail-overview">{overview}</p>
            </>
          )}
        </div>
      </div>
    </article>
  )
}
