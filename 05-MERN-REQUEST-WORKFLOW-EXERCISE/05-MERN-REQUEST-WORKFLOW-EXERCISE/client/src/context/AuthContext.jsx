import { createContext, useContext, useEffect, useState } from 'react'
import { getErrorMessage, setUnauthorizedHandler } from '../api/axiosClient'
import * as authApi from '../api/authApi'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  // status: loading | authenticated | guest. notice: message for the login page
  const [session, setSession] = useState({ status: 'loading', user: null, notice: '' })

  const becomeUser = (user) => setSession({ status: 'authenticated', user, notice: '' })
  const becomeGuest = (notice = '') => setSession({ status: 'guest', user: null, notice })

  useEffect(() => {
    setUnauthorizedHandler(() => becomeGuest('Session expired. Please log in again.'))

    let ignore = false
    authApi
      .me({ skipAuthRedirect: true })
      .then((res) => {
        if (!ignore) becomeUser(res.data.data)
      })
      .catch((error) => {
        if (!ignore) becomeGuest(error.response?.status === 401 ? '' : getErrorMessage(error))
      })
    return () => {
      ignore = true
    }
  }, [])

  const login = async (credentials) => {
    const res = await authApi.login(credentials)
    becomeUser(res.data.data)
  }

  const logout = async () => {
    try {
      await authApi.logout()
    } catch {
      // never leave the user stuck on a protected page
    }
    becomeGuest()
  }

  const reloadProfile = async () => {
    const res = await authApi.me()
    becomeUser(res.data.data)
  }

  return (
    <AuthContext.Provider value={{ ...session, login, logout, reloadProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext)
