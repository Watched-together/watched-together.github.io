import { useState } from 'react'
import { useLang } from '../contexts/language-context'
import { t } from '../i18n'

interface PasswordInputProps {
  id: string
  value: string
  onChange: (value: string) => void
  placeholder: string
  autoComplete: 'current-password' | 'new-password'
}

const EYE = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
)

const EYE_OFF = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M3 3l18 18" />
    <path d="M10.6 6.2A10.9 10.9 0 0 1 12 6c6.5 0 10 6 10 6a17.4 17.4 0 0 1-3.3 4" />
    <path d="M6.6 6.7C3.8 8.5 2 12 2 12s3.5 6 10 6a10.7 10.7 0 0 0 4.4-.9" />
    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
  </svg>
)

export function PasswordInput({
  id,
  value,
  onChange,
  placeholder,
  autoComplete,
}: PasswordInputProps) {
  const { lang } = useLang()
  const [visible, setVisible] = useState(false)
  const label = t(lang, visible ? 'auth.hidePassword' : 'auth.showPassword')

  return (
    <div className="password-field">
      <input
        id={id}
        className="input"
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required
      />
      <button
        type="button"
        className="password-toggle"
        onClick={() => setVisible((current) => !current)}
        aria-label={label}
        title={label}
        aria-pressed={visible}
      >
        {visible ? EYE_OFF : EYE}
      </button>
    </div>
  )
}
