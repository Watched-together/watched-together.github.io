import { useCallback, useEffect, useRef, useState } from 'react'
import { useLang } from '../contexts/LanguageContext'
import { t } from '../i18n'

export interface CarouselItem {
  src: string
  alt: string
  /** Optional YouTube embed URL for trailers (rendered as iframe in the lightbox). */
  video?: string
}

interface CarouselProps {
  items: CarouselItem[]
  /** 'art' — арты в формате 16/9 с cover (комбинируются по размеру); 'poster' — полный размер постеров. */
  variant?: 'poster' | 'art'
  /** When provided, items become clickable and open the lightbox. */
  onItemClick?: (item: CarouselItem) => void
}

export function Carousel({ items, variant = 'poster', onItemClick }: CarouselProps) {
  const { lang } = useLang()
  const trackRef = useRef<HTMLDivElement | null>(null)
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(false)

  const updateArrows = useCallback(() => {
    const el = trackRef.current
    if (!el) return
    setCanPrev(el.scrollLeft > 4)
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4)
  }, [])

  const itemsKey = items.map((item) => item.src).join('|')

  useEffect(() => {
    updateArrows()
    const el = trackRef.current
    if (!el) return
    el.addEventListener('scroll', updateArrows, { passive: true })
    window.addEventListener('resize', updateArrows)
    return () => {
      el.removeEventListener('scroll', updateArrows)
      window.removeEventListener('resize', updateArrows)
    }
  }, [updateArrows, itemsKey])

  if (items.length === 0) return null

  const scrollBy = (direction: 1 | -1) => {
    const el = trackRef.current
    if (!el) return
    el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: 'smooth' })
  }

  return (
    <div className={variant === 'art' ? 'carousel carousel-art' : 'carousel'}>
      <div className="carousel-viewport">
        <div className="carousel-track" ref={trackRef} onScroll={updateArrows}>
          {items.map((item, index) => (
            <div className="carousel-item" key={`${item.src}-${index}`}>
              {onItemClick ? (
                <button
                  type="button"
                  className="carousel-item-btn"
                  onClick={() => onItemClick(item)}
                  aria-label={item.alt}
                >
                  <img src={item.src} alt={item.alt} loading="lazy" />
                </button>
              ) : (
                <img src={item.src} alt={item.alt} loading="lazy" />
              )}
            </div>
          ))}
        </div>
      </div>
      {canPrev && (
        <button
          type="button"
          className="carousel-btn carousel-btn-prev"
          onClick={() => scrollBy(-1)}
          aria-label={t(lang, 'carousel.prev')}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path
              d="M15 5l-7 7 7 7"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      )}
      {canNext && (
        <button
          type="button"
          className="carousel-btn carousel-btn-next"
          onClick={() => scrollBy(1)}
          aria-label={t(lang, 'carousel.next')}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path
              d="M9 5l7 7-7 7"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      )}
    </div>
  )
}
