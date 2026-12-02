/**
 *  - GET /search?query=...         -> data[] { tvdb_id, type, name, image_url, ... }
 *  - GET /series/filter?...        -> data[] { id, name, image, year, status, ... }
 *  - GET /series/{id}              -> data { id, name, image, year, status, ... }
 *  - GET /series/{id}/translations/{lang} -> data { name, overview }
 *  - GET /series/{id}/artworks     -> data[] { id, type, image, ... }
 *  - GET /movies/{id}              -> same shape as series
 */

const ARTWORK_BASE = 'https://artworks.thetvdb.com'
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
const PROXY_URL = (import.meta.env.VITE_TVDB_PROXY_URL as string | undefined) ??
  (SUPABASE_URL ? `${SUPABASE_URL.replace(/\/$/, '')}/functions/v1/tvdb-proxy` : '')

if (!PROXY_URL) {
  console.warn('[tvdb] VITE_SUPABASE_URL (or VITE_TVDB_PROXY_URL) is not set. TheTVDB requests will fail.')
}
const API_BASE = PROXY_URL.replace(/\/$/, '')

export type UiLang = 'en' | 'ru'
export type MediaType = 'series' | 'movie'

const LANG_CODE: Record<UiLang, string> = { en: 'eng', ru: 'rus' }

export interface TvdbShow {
  id: string
  type: MediaType
  name: string
  translations: Record<string, string>
  overview?: string
  overviews: Record<string, string>
  poster?: string
  year?: string
  status?: string
  runtime?: number
}

export interface TvdbArtwork {
  id: string
  type: string
  image: string
  name?: string
  width?: number
  height?: number
}

export interface TvdbTrailer {
  id: string
  name: string
  image?: string
  video?: string
}

/**
 * TheTVDB artwork types that belong to the "art" carousel (poster / backdrop /
 * fanart / logo). Verified against live API responses: 1 - graphical, 2 - poster,
 * 3 - fanart/background. Other types (screenshots, icons, clear art, season
 * banners) are used for their own carousels.
 */
const ART_TYPES = new Set(['1', '2', '3'])

const DECORATIVE_ART_TYPES = new Set(['5', '7', '22', '23'])

export function isArtworkType(type: string): boolean {
  const normalized = type.toLowerCase()
  if (ART_TYPES.has(normalized)) return true
  // TheTVDB also returns numeric artwork type IDs (e.g. movie posters = 14,
  // backgrounds = 15) — treat numeric types as artwork and split by size later.
  if (/^\d+$/.test(normalized)) return true
  return false
}

export function isScreenshotArtwork(artwork: TvdbArtwork): boolean {
  const type = artwork.type.toLowerCase()
  if (type.includes('screenshot')) return true
  if (isArtworkType(type)) return false
  if (DECORATIVE_ART_TYPES.has(type)) return false
  return true
}

async function request(path: string): Promise<any> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      Accept: 'application/json',
      ...(SUPABASE_ANON_KEY ? { apikey: SUPABASE_ANON_KEY } : {}),
    },
  })

  if (!res.ok) {
    let detail = ''
    try {
      const body = await res.json()
      detail = body?.message ? String(body.message) : ''
    } catch {
      // Non-JSON error — keep the status code only.
    }
    throw new Error(
      `TheTVDB proxy request failed: ${res.status}${detail ? ` — ${detail}` : ''} (${path})`,
    )
  }

  return res.json()
}

function artworkUrl(path?: string | null): string | undefined {
  if (!path) return undefined
  if (/^https?:\/\//i.test(path)) return path
  return `${ARTWORK_BASE}${path.startsWith('/') ? '' : '/'}${path}`
}

function youtubeThumb(url?: string | null): string | undefined {
  if (!url) return undefined
  const match = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/.exec(url)
  return match ? `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg` : undefined
}

function youtubeEmbed(url?: string | null): string | undefined {
  if (!url) return undefined
  const match = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/.exec(url)
  return match ? `https://www.youtube.com/embed/${match[1]}` : undefined
}

function statusName(status: unknown): string | undefined {
  if (!status) return undefined
  if (typeof status === 'string') return status
  if (typeof status === 'object' && 'name' in status) {
    return String((status as { name?: unknown }).name ?? '') || undefined
  }
  return undefined
}

function yearOf(item: { year?: unknown; firstAired?: unknown; first_air_time?: unknown }) {
  const raw = item.year ?? item.firstAired ?? item.first_air_time
  if (!raw) return undefined
  return String(raw).slice(0, 4)
}

async function mapLimit<T>(items: T[], limit: number, fn: (item: T) => Promise<void>) {
  let index = 0
  const workers = Array.from({ length: Math.min(limit, items.length) || 1 }, async () => {
    while (index < items.length) {
      const current = index++
      await fn(items[current])
    }
  })
  await Promise.all(workers)
}

function fromSearch(item: any): TvdbShow {
  const type: MediaType = item.type === 'movie' ? 'movie' : 'series'
  const show: TvdbShow = {
    id: String(item.tvdb_id ?? item.id ?? '').replace(/^(series|movie)-/, ''),
    type,
    name: item.name ?? '',
    translations: item.translations ?? {},
    overview: item.overview ?? undefined,
    overviews: item.overviews ?? {},
    poster: artworkUrl(item.image_url ?? item.image),
    year: yearOf(item),
    status: statusName(item.status),
  }
  seedTranslations(show)
  return show
}

function fromList(item: any): TvdbShow {
  return {
    id: String(item.id ?? ''),
    type: 'series',
    name: item.name ?? '',
    translations: {},
    overview: item.overview ?? undefined,
    overviews: {},
    poster: artworkUrl(item.image),
    year: yearOf(item),
    status: statusName(item.status),
    runtime: item.averageRuntime ?? undefined,
  }
}

type TranslationData = { name?: string; overview?: string }

const translationCache = new Map<string, TranslationData>()
const translationInFlight = new Map<string, Promise<TranslationData>>()
let popularBase: TvdbShow[] | null = null

function translationKey(type: MediaType, id: string, code: string): string {
  return `${type}:${id}:${code}`
}

function seedTranslations(show: TvdbShow) {
  for (const [code, name] of Object.entries(show.translations)) {
    if (!name) continue
    const key = translationKey(show.type, show.id, code)
    translationCache.set(key, { ...translationCache.get(key), name })
  }
  for (const [code, overview] of Object.entries(show.overviews)) {
    if (!overview) continue
    const key = translationKey(show.type, show.id, code)
    translationCache.set(key, { ...translationCache.get(key), overview })
  }
}

function fetchTranslation(type: MediaType, id: string, code: string) {
  const key = translationKey(type, id, code)
  const cached = translationCache.get(key)
  if (cached) return Promise.resolve(cached)

  const inFlight = translationInFlight.get(key)
  if (inFlight) return inFlight

  const promise: Promise<TranslationData> = (async () => {
    try {
      const folder = type === 'movie' ? 'movies' : 'series'
      const data = await request(`/${folder}/${id}/translations/${code}`)
      const tr = data?.data
      const value: TranslationData = {
        name: tr?.name ? String(tr.name) : undefined,
        overview: tr?.overview ? String(tr.overview) : undefined,
      }
      translationCache.set(key, value)
      return value
    } catch {
      translationCache.set(key, {})
      return {}
    } finally {
      translationInFlight.delete(key)
    }
  })()

  translationInFlight.set(key, promise)
  return promise
}

async function ensureTranslation(show: TvdbShow, code: string) {
  if (show.translations[code] !== undefined) return
  const tr = await fetchTranslation(show.type, show.id, code)
  if (tr.name) show.translations[code] = tr.name
  if (tr.overview) show.overviews[code] = tr.overview
}

async function loadPopularBase(): Promise<TvdbShow[]> {
  if (popularBase) return popularBase
  const data = await request('/series/filter?sort=score&sortType=desc&page=0')
  const raw = Array.isArray(data?.data) ? data.data : []
  const items: TvdbShow[] = raw.filter((x: any) => x?.name).slice(0, 24).map(fromList)
  popularBase = items
  return items
}

export const tvdb = {
  async search(query: string): Promise<TvdbShow[]> {
    const data = await request(`/search?query=${encodeURIComponent(query)}`)
    const raw = Array.isArray(data?.data) ? data.data : []
    return raw
      .filter((item: any) => item?.type === 'series' || item?.type === 'movie')
      .map(fromSearch)
      .filter((show: TvdbShow) => show.name && show.id)
  },

  async popular(lang: UiLang): Promise<TvdbShow[]> {
    const items = await loadPopularBase()
    const code = LANG_CODE[lang]
    if (code !== 'eng') {
      await mapLimit(items, 6, (show) => ensureTranslation(show, code))
    }
    return items
  },

  async getShow(id: string, type: MediaType, lang: UiLang): Promise<TvdbShow | null> {
    const folder = type === 'movie' ? 'movies' : 'series'
    const data = await request(`/${folder}/${id}`)
    const item = data?.data
    if (!item) return null

    const show: TvdbShow = {
      id: String(item.id ?? id),
      type,
      name: item.name ?? '',
      translations: {},
      overview: item.overview ?? undefined,
      overviews: {},
      poster: artworkUrl(item.image),
      year: yearOf(item),
      status: statusName(item.status),
      runtime: item.runtime ?? item.averageRuntime ?? undefined,
    }

    const code = LANG_CODE[lang]
    if (code !== 'eng') {
      await ensureTranslation(show, code)
    }

    return show
  },

  async getArtworks(id: string, type: MediaType): Promise<TvdbArtwork[]> {
    const path = type === 'movie' ? `/movies/${id}/extended` : `/series/${id}/artworks`
    const data = await request(path)
    const payload = data?.data
    const raw = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.artworks)
        ? payload.artworks
        : []
    const artworks: TvdbArtwork[] = raw
      .filter((item: any) => item?.image ?? item?.image_url)
      .map((item: any) => ({
        id: String(item.id ?? ''),
        type: String(item.type ?? type),
        image: artworkUrl(item.image ?? item.image_url),
        name: item.name ? String(item.name) : undefined,
        width: item.width ? Number(item.width) : undefined,
        height: item.height ? Number(item.height) : undefined,
      }))
    return artworks.filter((artwork) => artwork.image)
  },

  async getTrailers(id: string, type: MediaType): Promise<TvdbTrailer[]> {
    const path = type === 'movie' ? `/movies/${id}/extended` : `/series/${id}/videos`
    const data = await request(path)
    const payload = data?.data
    const raw = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.videos)
        ? payload.videos
        : Array.isArray(payload?.trailers)
          ? payload.trailers
          : []
    const trailers: TvdbTrailer[] = raw
      .filter((item: any) => item?.name)
      .map((item: any) => ({
        id: String(item.id ?? ''),
        name: String(item.name ?? ''),
        image: artworkUrl(item.image ?? item.thumbnail ?? item.poster) ?? youtubeThumb(item.url),
        video: youtubeEmbed(item.url),
      }))
    return trailers
  },
}

export function localizeTitle(show: TvdbShow, lang: UiLang): string {
  const code = LANG_CODE[lang]
  return show.translations[code]?.trim() || show.name
}

export function localizeOverview(show: TvdbShow, lang: UiLang): string | undefined {
  const code = LANG_CODE[lang]
  return show.overviews[code]?.trim() || show.overview
}
