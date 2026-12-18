import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import { getErrorMessage } from '../api/axiosClient'
import Message from '../components/Message'
import { useAuth } from '../context/AuthContext'
import { validateLogin } from '../utils/validators'

export default function LoginPage() {
  const { login, notice } = useAuth()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    const found = validateLogin(form)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setBusy(true)
    try {
      // On success PublicOnlyRoute redirects to /dashboard
      await login({ email: form.email.trim(), password: form.password })
    } catch (err) {
      setError(getErrorMessage(err))
      setBusy(false)
    }
  }

  return (
    <main>
      <h1>Login</h1>
      <Message type="success" text={location.state?.message} />
      <Message text={error || notice} />
      <form onSubmit={submit} noValidate>
        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={change} />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </label>
        <label>
          Password
          <input name="password" type="password" value={form.password} onChange={change} />
          {errors.password && <span className="field-error">{errors.password}</span>}
        </label>
        <button disabled={busy}>{busy ? 'Please wait...' : 'Login'}</button>
      </form>
      <p>New here? <Link to="/register">Register</Link></p>
    </main>
  )
}
