export type AuthErrorCode =
  | 'invalidCredentials'
  | 'emailNotConfirmed'
  | 'userExists'
  | 'weakPassword'
  | 'rateLimit'
  | 'invalidEmail'
  | 'notConfigured'
  | 'generic'

export function authErrorCode(message: string): AuthErrorCode {
  const text = message.toLowerCase()

  if (text.includes('invalid login credentials')) return 'invalidCredentials'
  if (text.includes('email not confirmed')) return 'emailNotConfirmed'
  if (text.includes('already registered') || text.includes('already exists')) return 'userExists'
  if (
    text.includes('password') &&
    (text.includes('6 characters') ||
      text.includes('at least') ||
      text.includes('weak') ||
      text.includes('short'))
  ) {
    return 'weakPassword'
  }
  if (text.includes('rate limit') || text.includes('too many')) return 'rateLimit'
  if (text.includes('invalid email') || text.includes('validate email')) return 'invalidEmail'
  return 'generic'
}
