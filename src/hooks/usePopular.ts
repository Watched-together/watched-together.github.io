import { useCallback, useEffect, useState } from 'react'
import { useLang } from '../contexts/LanguageContext'
import { t } from '../i18n'
import { tvdb, type TvdbShow } from '../services/tvdb'

export function usePopular() {
  const { lang } = useLang()
  const [shows, setShows] = useState<TvdbShow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const reload = useCallback(() => {
    let active = true
    setLoading(true)
    setError(null)
    tvdb
      .popular(lang)
      .then((data) => {
        if (active) setShows(data)
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : t(lang, 'common.error'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [lang])

  useEffect(() => reload(), [reload])

  return { shows, loading, error, reload }
}
