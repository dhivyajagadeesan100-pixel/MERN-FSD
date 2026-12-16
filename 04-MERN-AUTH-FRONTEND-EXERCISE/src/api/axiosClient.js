import axios from 'axios'

// The same relative path works on localhost (Vite proxy) and on Vercel (rewrite).
const axiosClient = axios.create({ baseURL: '/api' })

let onUnauthorized = () => {}

export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler
}

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // A request marked skipAuthRedirect expects that a 401 can be normal
    if (error.response?.status === 401 && !error.config?.skipAuthRedirect) {
      onUnauthorized()
    }
    return Promise.reject(error)
  },
)

export default axiosClient
