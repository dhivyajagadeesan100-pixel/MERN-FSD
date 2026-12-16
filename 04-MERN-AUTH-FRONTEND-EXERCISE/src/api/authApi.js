import axiosClient from './axiosClient'

const skip = { skipAuthRedirect: true }

export const register = (data) => axiosClient.post('/auth/register', data, skip)

export const login = (data) => axiosClient.post('/auth/login', data, skip)

export const me = (config) => axiosClient.get('/auth/me', config)

export const logout = () => axiosClient.post('/auth/logout', null, skip)
