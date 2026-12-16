import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { getErrorMessage } from '../api/errors'

export default function DashboardPage() {
  const { user, logout, reloadProfile } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const handleReload = async () => {
    setError('')
    setBusy(true)
    try {
      await reloadProfile()
    } catch (err) {
      // A 401 is handled by the interceptor
      if (err.response?.status !== 401) setError(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const handleLogout = async () => {
    setBusy(true)
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <main>
      <h1>{user.role === 'ADMIN' ? 'Admin Dashboard' : 'Customer Dashboard'}</h1>

      {error && <p className="error" role="alert">{error}</p>}

      <p>Name: {user.name}</p>
      <p>Email: {user.email}</p>
      <p>Age: {user.age}</p>
      <p>Role: {user.role}</p>

      <button type="button" onClick={handleReload} disabled={busy}>
        Reload profile
      </button>{' '}
      <button type="button" onClick={handleLogout} disabled={busy}>
        Logout
      </button>
    </main>
  )
}
