import { useCallback, useEffect, useState } from 'react'
import { useLang } from '../contexts/language-context'
import { t, type Lang } from '../i18n'
import { tvdb, type TvdbShow } from '../services/tvdb'

export function usePopular() {
  const { lang } = useLang()
  const [shows, setShows] = useState<TvdbShow[]>([])
  const [error, setError] = useState<{ lang: Lang; message: string } | null>(null)
  const [loadedLang, setLoadedLang] = useState<Lang | null>(null)
  const [requestId, setRequestId] = useState(0)

  useEffect(() => {
    let active = true
    tvdb
      .popular(lang)
      .then((data) => {
        if (!active) return
        setShows(data)
        setError(null)
      })
      .catch((err) => {
        if (!active) return
        setError({
          lang,
          message: err instanceof Error ? err.message : t(lang, 'common.error'),
        })
      })
      .finally(() => {
        if (active) setLoadedLang(lang)
      })
    return () => {
      active = false
    }
  }, [lang, requestId])

  const reload = useCallback(() => {
    setLoadedLang(null)
    setError(null)
    setRequestId((id) => id + 1)
  }, [])

  const loading = loadedLang !== lang
  const currentError = error?.lang === lang ? error.message : null

  return { shows, loading, error: currentError, reload }
}
