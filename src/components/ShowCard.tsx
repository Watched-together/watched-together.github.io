import { useState } from 'react'
import { useRouter } from '../router-context'
import { useLang } from '../contexts/language-context'
import { localizeTitle, type TvdbShow } from '../services/tvdb'
import { localizeStatus, t } from '../i18n'

interface ShowCardProps {
  show: TvdbShow
}

type ImageState = 'loading' | 'loaded' | 'error'

export function ShowCard({ show }: ShowCardProps) {
  const { navigate } = useRouter()
  const { lang } = useLang()
  const [imageState, setImageState] = useState<ImageState>(show.poster ? 'loading' : 'error')

  const title = localizeTitle(show, lang)
  const showOriginal = title !== show.name && Boolean(show.name)
  const meta =
    [show.year, show.status ? localizeStatus(lang, show.status) : undefined]
      .filter(Boolean)
      .join(' · ') || t(lang, 'common.unknown')

  const open = () => navigate(`/show/${show.id}?type=${show.type}`)

  return (
    <article
      className="card"
      role="button"
      tabIndex={0}
      onClick={open}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          open()
        }
      }}
      aria-label={title}
    >
      <div className={`thumb${imageState === 'loaded' ? ' is-loaded' : ''}`}>
        {show.poster && imageState !== 'error' ? (
          <img
            className='poster-image'
            src={show.poster}
            alt={title}
            loading="lazy"
            onLoad={() => setImageState('loaded')}
            onError={() => setImageState('error')}
          />
        ) : (
          <div className="poster-fallback" aria-hidden="true">
            <span>WT</span>
          </div>
        )}
        <div className="card-body">
          <h3 className="title" title={title}>
            {title}
          </h3>
            {showOriginal && <p className="subtitle">{show.name}</p>}
          <p className="meta">{meta}</p>
        </div>
        {imageState === 'loading' && <div className="thumb-skeleton" />}
        <span className="badge">{t(lang, show.type === 'movie' ? 'badge.movie' : 'badge.series')}</span>
      </div>
    </article>
  )
}
