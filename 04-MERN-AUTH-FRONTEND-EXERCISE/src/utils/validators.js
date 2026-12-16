// Same rules as the backend. Each function returns an error message or ''.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const validateName = (name) => (name.trim() ? '' : 'Name is required')

export function validateEmail(email) {
  if (!email.trim()) return 'Email is required'
  return EMAIL_PATTERN.test(email.trim()) ? '' : 'Please enter a valid email'
}

export function validatePassword(password) {
  if (!password) return 'Password is required'
  if (password.length < 8) return 'Password must be at least 8 characters'
  if (!/[A-Z]/.test(password)) return 'Password must have an uppercase letter'
  if (!/[a-z]/.test(password)) return 'Password must have a lowercase letter'
  if (!/[^A-Za-z0-9]/.test(password)) return 'Password must have a special character'
  return ''
}

export function validateAge(age) {
  if (age.trim() === '') return 'Age is required'
  const value = Number(age)
  if (!Number.isInteger(value)) return 'Age must be a whole number'
  return value >= 18 ? '' : 'Age must be 18 or above'
}

// Keeps only the fields that have an error
export const collectErrors = (checks) =>
  Object.fromEntries(Object.entries(checks).filter(([, message]) => message))
