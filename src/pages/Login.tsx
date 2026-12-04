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

export function Login() {
  const { lang } = useLang()
  const { navigate } = useRouter()
  const { session, loading, signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<ErrorCode | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!loading && session) navigate('/')
  }, [loading, session, navigate])

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (submitting) return

    const invalid = validateCredentials(email, password)
    if (invalid) {
      setError(invalid)
      return
    }

    setSubmitting(true)
    setError(null)
    const result = await signIn(email, password)
    setSubmitting(false)
    if (!result.ok) setError(result.code)
  }

  return (
    <AuthShell
      title={t(lang, 'auth.loginTitle')}
      subtitle={t(lang, 'auth.loginSubtitle')}
      footer={
        <>
          <span>{t(lang, 'auth.noAccount')}</span>
          <button type="button" className="link-btn" onClick={() => navigate('/register')}>
            {t(lang, 'auth.createAccount')}
          </button>
        </>
      }
    >
      <form className="auth-form" onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="login-email">{t(lang, 'auth.email')}</label>
          <input
            id="login-email"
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
          <label htmlFor="login-password">{t(lang, 'auth.password')}</label>
          <PasswordInput
            id="login-password"
            value={password}
            onChange={setPassword}
            placeholder={t(lang, 'auth.passwordPlaceholder')}
            autoComplete="current-password"
          />
        </div>

        {error && (
          <p className="form-alert" role="alert">
            {t(lang, `auth.errors.${error}`)}
          </p>
        )}

        <button className="btn btn-primary btn-block" type="submit" disabled={submitting}>
          {submitting ? t(lang, 'common.loading') : t(lang, 'auth.loginAction')}
        </button>
      </form>
    </AuthShell>
  )
}
