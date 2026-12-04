import { useEffect, useState } from 'react'
import { AuthShell } from '../components/AuthShell'
import { PasswordInput } from '../components/PasswordInput'
import { useAuth } from '../contexts/auth-context'
import { useLang } from '../contexts/language-context'
import { t } from '../i18n'
import { useRouter } from '../router-context'
import type { AuthErrorCode } from '../services/authErrors'
import { validateCredentials, type FormErrorCode } from '../services/authValidation'

type ErrorCode = AuthErrorCode | FormErrorCode

const CHECK = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
)

export function Register() {
  const { lang } = useLang()
  const { navigate } = useRouter()
  const { session, loading, signUp } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<ErrorCode | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [needsConfirmation, setNeedsConfirmation] = useState(false)

  useEffect(() => {
    if (!loading && session) navigate('/')
  }, [loading, session, navigate])

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (submitting) return

    const invalid = validateCredentials(email, password, confirm)
    if (invalid) {
      setError(invalid)
      return
    }

    setSubmitting(true)
    setError(null)
    const result = await signUp(email, password)
    setSubmitting(false)

    if (!result.ok) {
      setError(result.code)
      return
    }
    if (result.needsConfirmation) setNeedsConfirmation(true)
  }

  return (
    <AuthShell
      title={t(lang, 'auth.registerTitle')}
      subtitle={t(lang, 'auth.registerSubtitle')}
      footer={
        <>
          <span>{t(lang, 'auth.haveAccount')}</span>
          <button type="button" className="link-btn" onClick={() => navigate('/login')}>
            {t(lang, 'auth.loginAction')}
          </button>
        </>
      }
    >
      {needsConfirmation ? (
        <div className="form-success" role="status">
          <span className="form-success-icon" aria-hidden="true">
            {CHECK}
          </span>
          <p>{t(lang, 'auth.checkEmail')}</p>
          <button
            type="button"
            className="btn btn-primary btn-block"
            onClick={() => navigate('/login')}
          >
            {t(lang, 'auth.loginAction')}
          </button>
        </div>
      ) : (
        <form className="auth-form" onSubmit={submit} noValidate>
          <div className="field">
            <label htmlFor="register-email">{t(lang, 'auth.email')}</label>
            <input
              id="register-email"
              className="input"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder={t(lang, 'auth.emailPlaceholder')}
              autoComplete="email"
              autoFocus
              required
            />
          </div>

          <div className="field">
            <label htmlFor="register-password">{t(lang, 'auth.password')}</label>
            <PasswordInput
              id="register-password"
              value={password}
              onChange={setPassword}
              placeholder={t(lang, 'auth.passwordPlaceholder')}
              autoComplete="new-password"
            />
          </div>

          <div className="field">
            <label htmlFor="register-confirm">{t(lang, 'auth.confirmPassword')}</label>
            <PasswordInput
              id="register-confirm"
              value={confirm}
              onChange={setConfirm}
              placeholder={t(lang, 'auth.confirmPlaceholder')}
              autoComplete="new-password"
            />
          </div>

          {error && (
            <p className="form-alert" role="alert">
              {t(lang, `auth.errors.${error}`)}
            </p>
          )}

          <button className="btn btn-primary btn-block" type="submit" disabled={submitting}>
            {submitting ? t(lang, 'common.loading') : t(lang, 'auth.registerAction')}
          </button>
        </form>
      )}
    </AuthShell>
  )
}
