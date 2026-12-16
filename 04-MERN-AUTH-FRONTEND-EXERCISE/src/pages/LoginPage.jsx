import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { getErrorMessage } from '../api/errors'
import * as v from '../utils/validators'

export default function LoginPage() {
  const { login, notice, clearNotice } = useAuth()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    clearNotice()

    const errors = v.collectErrors({
      email: v.validateEmail(form.email),
      password: form.password ? '' : 'Password is required',
    })
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSubmitting(true)
    try {
      // On success PublicOnlyRoute redirects to /dashboard
      await login({ email: form.email.trim(), password: form.password })
    } catch (err) {
      setError(getErrorMessage(err))
      setSubmitting(false)
    }
  }

  return (
    <main>
      <h1>Login</h1>

      {location.state?.message && <p className="success">{location.state.message}</p>}
      {notice && <p className="error" role="alert">{notice}</p>}
      {error && <p className="error" role="alert">{error}</p>}

      <form onSubmit={handleSubmit} noValidate>
        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={handleChange} />
          {fieldErrors.email && <span className="error">{fieldErrors.email}</span>}
        </label>
        <label>
          Password
          <input name="password" type="password" value={form.password} onChange={handleChange} />
          {fieldErrors.password && <span className="error">{fieldErrors.password}</span>}
        </label>
        <button type="submit" disabled={submitting}>
          {submitting ? 'Please wait...' : 'Login'}
        </button>
      </form>

      <p>
        New here? <Link to="/register">Register</Link>
      </p>
    </main>
  )
}
