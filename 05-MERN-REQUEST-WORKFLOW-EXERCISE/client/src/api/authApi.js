import axiosClient from './axiosClient'

// For these calls a 401 does not mean "your session expired"
const skip = { skipAuthRedirect: true }

export const register = (data) => axiosClient.post('/auth/register', data, skip)
export const login = (data) => axiosClient.post('/auth/login', data, skip)
export const logout = () => axiosClient.post('/auth/logout', null, skip)
export const me = (config) => axiosClient.get('/auth/me', config)
