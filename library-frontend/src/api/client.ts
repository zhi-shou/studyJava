import axios, {
  type AxiosError,
  type InternalAxiosRequestConfig,
} from 'axios'
import { refreshAccessToken } from '@/api/auth'
import { ApiError, type ApiResponse } from '@/types/api'
import { useAuthStore } from '@/stores/authStore'
import { useGlobalErrorStore } from '@/stores/globalErrorStore'

const baseURL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080'

export const apiClient = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

interface RetryAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean
}

let refreshPromise: Promise<string | null> | null = null

function redirectToLogin() {
  const redirect = encodeURIComponent(window.location.pathname + window.location.search)
  window.location.href = `/login?redirect=${redirect}`
}

async function tryRefreshAccessToken(): Promise<string | null> {
  const { refreshToken, updateTokens } = useAuthStore.getState()
  if (!refreshToken) return null

  try {
    const data = await refreshAccessToken(refreshToken)
    updateTokens(data.token, data.refreshToken)
    return data.token
  } catch {
    return null
  }
}

function refreshAccessTokenOnce(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = tryRefreshAccessToken().finally(() => {
      refreshPromise = null
    })
  }
  return refreshPromise
}

function isAuthEndpoint(url: string | undefined): boolean {
  if (!url) return false
  return (
    url.includes('/auth/login') ||
    url.includes('/auth/register') ||
    url.includes('/auth/reset-password') ||
    url.includes('/auth/refresh') ||
    url.includes('/auth/logout')
  )
}

function showGlobalError(message: string) {
  useGlobalErrorStore.getState().show(message)
}

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = useAuthStore.getState().token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => {
    const contentType = response.headers['content-type'] as string | undefined
    if (!contentType?.includes('application/json')) {
      return response
    }

    const body = response.data as ApiResponse<unknown>
    if (body && typeof body === 'object' && 'code' in body && body.code !== 0) {
      throw new ApiError(body.code, body.message ?? '请求失败')
    }
    return response
  },
  async (error: AxiosError<ApiResponse<unknown>>) => {
    const status = error.response?.status
    const body = error.response?.data
    const config = error.config as RetryAxiosRequestConfig | undefined

    if (status === 401 && config && !config._retry && !isAuthEndpoint(config.url)) {
      config._retry = true
      const newToken = await refreshAccessTokenOnce()
      if (newToken) {
        config.headers.Authorization = `Bearer ${newToken}`
        return apiClient(config)
      }
      useAuthStore.getState().logout()
      redirectToLogin()
      return Promise.reject(new ApiError(401, body?.message ?? '未登录或 token 已过期'))
    }

    if (status === 401) {
      if (!isAuthEndpoint(config?.url)) {
        useAuthStore.getState().logout()
        redirectToLogin()
      }
      return Promise.reject(new ApiError(401, body?.message ?? '未登录或 token 已过期'))
    }

    if (status === 403) {
      const message = body?.message ?? '权限不足'
      showGlobalError(message)
      return Promise.reject(new ApiError(403, message))
    }

    if (body && typeof body.code === 'number') {
      return Promise.reject(new ApiError(body.code, body.message ?? '请求失败'))
    }

    if (error.code === 'ERR_NETWORK' || !error.response) {
      showGlobalError('网络连接失败，请检查网络后重试')
    }

    return Promise.reject(error)
  },
)

export async function getData<T>(promise: Promise<{ data: ApiResponse<T> }>): Promise<T> {
  const { data } = await promise
  return data.data
}
