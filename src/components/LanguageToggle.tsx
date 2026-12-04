import { useLang } from '../contexts/language-context'
import { t } from '../i18n'
import type { Lang } from '../i18n'

const OPTIONS: { value: Lang; label: string }[] = [
  { value: 'en', label: 'EN' },
  { value: 'ru', label: 'RU' },
]

export function LanguageToggle() {
  const { lang, setLang } = useLang()

  return (
    <div className="lang-toggle" role="group" aria-label={t(lang, 'actions.language')}>
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          className={lang === option.value ? 'active' : ''}
          aria-pressed={lang === option.value}
          onClick={() =>  {setLang(option.value); window.location.pathname = './'}}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
