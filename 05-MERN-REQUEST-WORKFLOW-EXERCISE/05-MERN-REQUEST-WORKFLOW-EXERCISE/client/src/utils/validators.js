// These mirror the server rules. Each returns an error message or ''.
export const LOAN_TYPES = ['HOME', 'PERSONAL', 'EDUCATION', 'VEHICLE']

const onlyErrors = (checks) =>
  Object.fromEntries(Object.entries(checks).filter(([, message]) => message))

const email = (value) => {
  if (!value.trim()) return 'Email is required'
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? '' : 'Please enter a valid email'
}

const numberIn = (value, label, min, max, whole) => {
  if (String(value).trim() === '') return `${label} is required`
  const n = Number(value)
  if (whole && !Number.isInteger(n)) return `${label} must be a whole number`
  return n >= min && n <= max
    ? ''
    : `${label} must be from ${min.toLocaleString('en-US')} to ${max.toLocaleString('en-US')}`
}

export const validateLogin = (form) =>
  onlyErrors({ email: email(form.email), password: form.password ? '' : 'Password is required' })

export const validateRegister = (form) =>
  onlyErrors({
    name: form.name.trim() ? '' : 'Name is required',
    email: email(form.email),
    password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}$/.test(form.password)
      ? ''
      : 'Use 8+ characters with an uppercase, a lowercase and a special character',
    age: numberIn(form.age, 'Age', 18, 120, true),
  })

export const validateRequest = (form) => {
  const length = form.purpose.trim().length
  return onlyErrors({
    loanType: LOAN_TYPES.includes(form.loanType) ? '' : 'Loan type is required',
    amount: numberIn(form.amount, 'Amount', 10000, 10000000),
    tenureMonths: numberIn(form.tenureMonths, 'Tenure', 6, 360, true),
    purpose: length >= 10 && length <= 200 ? '' : 'Purpose must be 10 to 200 characters',
  })
}

export const validateRemarks = (remarks, rejecting) => {
  if (rejecting && !remarks.trim()) return 'Remarks are required when rejecting a request'
  return remarks.trim().length > 300 ? 'Remarks cannot exceed 300 characters' : ''
}

export const toRequestBody = (form) => ({
  loanType: form.loanType,
  amount: Number(form.amount),
  tenureMonths: Number(form.tenureMonths),
  purpose: form.purpose.trim(),
})
