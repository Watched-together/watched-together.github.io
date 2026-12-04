import { useEffect, useState } from 'react'
import { Carousel, type CarouselItem } from '../components/Carousel'
import { useLang } from '../contexts/language-context'
import { localizeStatus, t, type Lang } from '../i18n'
import { useRouter } from '../router-context'
import {
  isArtworkType,
  isScreenshotArtwork,
  localizeOverview,
  localizeTitle,
  tvdb,
  type MediaType,
  type TvdbArtwork,
  type TvdbShow,
  type TvdbTrailer,
} from '../services/tvdb'

function ShowDetails({ id, type, lang }: { id: string; type: MediaType; lang: Lang }) {
  const { navigate } = useRouter()

  const [show, setShow] = useState<TvdbShow | null>(null)
  const [artworks, setArtworks] = useState<TvdbArtwork[]>([])
  const [trailers, setTrailers] = useState<TvdbTrailer[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [lightbox, setLightbox] = useState<CarouselItem | null>(null)

  useEffect(() => {
    let active = true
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

  useEffect(() => {
    if (!lightbox) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightbox])

  useEffect(() => {
    if (!show) return
    let active = true
    tvdb
      .getArtworks(show.id, show.type)
      .then((items) => {
        if (!active) return
        setArtworks(items)
      })
      .catch(() => {
        if (active) setArtworks([])
      })
    return () => {
      active = false
    }
  }, [show])

  useEffect(() => {
    if (!show) return
    let active = true
    tvdb
      .getTrailers(show.id, show.type)
      .then((items) => {
        if (!active) return
        setTrailers(items)
      })
      .catch(() => {
        if (active) setTrailers([])
      })
    return () => {
      active = false
    }
  }, [show])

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

  const screenshotItems: CarouselItem[] = artworks
    .filter(isScreenshotArtwork)
    .map((artwork) => ({ src: artwork.image, alt: title }))

  const posterArts = artworks
    .filter((artwork) => isArtworkType(artwork.type) && (artwork.height ?? 0) > (artwork.width ?? 0))
    .sort((a, b) => (b.height ?? 0) * (b.width ?? 0) - (a.height ?? 0) * (a.width ?? 0))
    .map((artwork) => ({ src: artwork.image, alt: title }))
  const backdropArts = artworks
    .filter((artwork) => isArtworkType(artwork.type) && (artwork.height ?? 0) <= (artwork.width ?? 0))
    .sort((a, b) => (b.height ?? 0) * (b.width ?? 0) - (a.height ?? 0) * (a.width ?? 0))
    .map((artwork) => ({ src: artwork.image, alt: title }))

  const artGroups: { heading: string; items: CarouselItem[]; variant: 'poster' | 'art' }[] = []
  if (posterArts.length > 0) {
    artGroups.push({ heading: t(lang, 'show.artwork'), items: posterArts, variant: 'poster' })
  }
  if (backdropArts.length > 0) {
    artGroups.push({ heading: t(lang, 'show.backdrops'), items: backdropArts, variant: 'art' })
  }

  const trailerItems: CarouselItem[] = trailers
    .filter((trailer) => trailer.image)
    .map((trailer) => ({ src: trailer.image as string, alt: trailer.name, video: trailer.video }))

  return (
      <article className="detail">
        <div className="detail-poster">
          {show.poster ? (
            <img src={show.poster} alt={title} />
          ) : (
            <img src={"https://artworks.thetvdb.com/banners/images/missing/series.jpg"} alt={title} />
            // <div className="poster-fallback" aria-hidden="true">
            //   <span>WT</span>
            // </div>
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
            <div>
              {overview && (
                <section className="section">
                  <div className="section-header">
                    <h2>{t(lang, 'show.overview')}</h2>
                  </div>
                  <p className="detail-overview">{overview}</p>
                </section>
              )}
              {trailerItems.length > 0 && (
                <section className="section">
                  <div className="section-header">
                    <h2>{t(lang, 'show.trailers')}</h2>
                  </div>
                  <Carousel items={trailerItems} onItemClick={(item) => setLightbox(item)} />
                </section>
              )}
              {artGroups.map((group) => (
                <section className="section" key={group.heading}>
                  <div className="section-header">
                    <h2>{group.heading}</h2>
                  </div>
                  <Carousel items={group.items} variant={group.variant} onItemClick={(item) => setLightbox(item)} />
                </section>
              ))}
              {screenshotItems.length > 0 && (
                <section className="section">
                  <div className="section-header">
                    <h2>{t(lang, 'show.screenshots')}</h2>
                  </div>
                  <Carousel items={screenshotItems} onItemClick={(item) => setLightbox(item)} />
                </section>
              )}
            </div>
          </div>
        </div>
        {lightbox && (
          <div className="lightbox" role="dialog" aria-modal="true" onClick={() => setLightbox(null)}>
            <button
              type="button"
              className="lightbox-close"
              onClick={() => setLightbox(null)}
              aria-label={t(lang, 'carousel.close')}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M18 6l-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </button>
            {lightbox.video ? (
              <div className="lightbox-media">
                <iframe
                  src={lightbox.video}
                  title={lightbox.alt}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <img
                className="lightbox-img"
                src={lightbox.src}
                alt={lightbox.alt}
                onClick={(e) => e.stopPropagation()}
              />
            )}
          </div>
        )}
      </article>
  )
}

export function Show() {
  const { pathname, search } = useRouter()
  const { lang } = useLang()
  const id = pathname.split('/').pop() ?? ''
  const type = ((new URLSearchParams(search).get('type') as MediaType) || 'series') as MediaType

  return <ShowDetails key={`${type}:${id}:${lang}`} id={id} type={type} lang={lang} />
}
