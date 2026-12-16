import { createContext, useContext, useEffect, useState } from 'react'
import { setUnauthorizedHandler } from '../api/axiosClient'
import * as authApi from '../api/authApi'
import { getErrorMessage } from '../api/errors'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState('loading') // loading | authenticated | guest
  const [notice, setNotice] = useState('') // message for the login page

  const becomeUser = (nextUser) => {
    setUser(nextUser)
    setStatus('authenticated')
    setNotice('')
  }

  const becomeGuest = (message = '') => {
    setUser(null)
    setStatus('guest')
    setNotice(message)
  }

  // A later 401: ProtectedRoute sees "guest" and redirects to /login
  useEffect(() => {
    setUnauthorizedHandler(() => becomeGuest('Session expired. Please log in again.'))
  }, [])

  // Session restore, once when the app loads
  useEffect(() => {
    let ignore = false
    authApi
      .me({ skipAuthRedirect: true })
      .then((res) => {
        if (!ignore) becomeUser(res.data.data)
      })
      .catch((error) => {
        if (ignore) return
        // 401 only means "guest", so no message for it
        becomeGuest(error.response?.status === 401 ? '' : getErrorMessage(error))
      })
    return () => {
      ignore = true
    }
  }, [])

  const login = async (credentials) => {
    const res = await authApi.login(credentials)
    becomeUser(res.data.data)
  }

  const register = (data) => authApi.register(data)

  const logout = async () => {
    try {
      await authApi.logout()
    } catch {
      // Even if the call fails, never leave the user stuck
    } finally {
      becomeGuest()
    }
  }

  const reloadProfile = async () => {
    const res = await authApi.me()
    becomeUser(res.data.data)
  }

  const clearNotice = () => setNotice('')

  const value = { user, status, notice, clearNotice, login, register, logout, reloadProfile }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext)
