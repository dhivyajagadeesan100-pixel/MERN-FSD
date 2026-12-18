import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { getErrorMessage } from '../api/axiosClient'
import Message from '../components/Message'
import { useAuth } from '../context/AuthContext'

export default function DashboardPage() {
  const { user, logout, reloadProfile } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const reload = async () => {
    setError('')
    setBusy(true)
    try {
      await reloadProfile()
    } catch (err) {
      setError(getErrorMessage(err))
    }
    setBusy(false)
  }

  const signOut = async () => {
    setBusy(true)
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <main>
      <h1>{user.role === 'ADMIN' ? 'Admin Dashboard' : 'Customer Dashboard'}</h1>
      <Message text={error} />
      <p>Name: {user.name}</p>
      <p>Email: {user.email}</p>
      <p>Age: {user.age}</p>
      <p>Role: {user.role}</p>
      <p><Link to="/requests">Requests</Link></p>
      <div className="actions">
        <button type="button" onClick={reload} disabled={busy}>Reload profile</button>
        <button type="button" onClick={signOut} disabled={busy}>Logout</button>
      </div>
    </main>
  )
}
