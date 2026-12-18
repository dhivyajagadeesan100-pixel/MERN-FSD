import axios from 'axios'

// Relative path: the Vite proxy (local) and the Vercel rewrite (live) forward it
const axiosClient = axios.create({ baseURL: '/api' })

let unauthorizedHandler = () => {}

export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler
}

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !error.config?.skipAuthRedirect) {
      unauthorizedHandler()
    }
    return Promise.reject(error)
  },
)

export const getErrorMessage = (error) => {
  if (!error.response) return 'Cannot reach the server. Please try again.'
  return error.response.data?.message ?? 'Cannot reach the server. Please try again.'
}

export default axiosClient
