export type FormErrorCode = 'required' | 'invalidEmail' | 'passwordTooShort' | 'passwordMismatch'

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function validateCredentials(
  email: string,
  password: string,
  confirmPassword?: string,
): FormErrorCode | null {
  if (!email.trim() || !password || (confirmPassword !== undefined && !confirmPassword)) {
    return 'required'
  }
  if (!isValidEmail(email.trim())) return 'invalidEmail'
  if (password.length < 6) return 'passwordTooShort'
  if (confirmPassword !== undefined && password !== confirmPassword) return 'passwordMismatch'
  return null
}
