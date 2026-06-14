import axios, { type AxiosRequestConfig } from 'axios'
import { store } from '../app/store'
import { logout, setCredentials } from '../features/auth/authSlice'

const baseURL = import.meta.env.VITE_API_URL

export const apiClient = axios.create({ baseURL })

apiClient.interceptors.request.use((config) => {
  const token = store.getState().auth.accessToken

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

interface RetryableRequestConfig extends AxiosRequestConfig {
  _retry?: boolean
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config as RetryableRequestConfig | undefined
    const status = error.response?.status

    if (status === 401 && config && !config._retry) {
      config._retry = true

      const refreshToken = store.getState().auth.refreshToken

      if (!refreshToken) {
        store.dispatch(logout())
        return Promise.reject(error)
      }

      try {
        const { data } = await axios.post(`${baseURL}/api/auth/refresh`, { refreshToken })

        store.dispatch(
          setCredentials({ accessToken: data.accessToken, refreshToken: data.refreshToken }),
        )

        config.headers = {
          ...config.headers,
          Authorization: `Bearer ${data.accessToken}`,
        }

        return apiClient(config)
      } catch (refreshError) {
        store.dispatch(logout())
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  },
)