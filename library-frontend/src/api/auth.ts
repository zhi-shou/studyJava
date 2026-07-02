import axios from 'axios'
import { apiClient, getData } from '@/api/client'
import {
  ApiError,
  type ApiResponse,
  type ChangePasswordRequest,
  type ForgotPasswordRequest,
  type LoginRequest,
  type LoginResponse,
  type RefreshTokenResponse,
  type RegisterRequest,
  type UpdateProfileRequest,
  type UserProfile,
  type ReaderBorrowStats,
} from '@/types/api'

const baseURL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080'

/** 无拦截器，避免 refresh / logout 循环 */
const authHttp = axios.create({
  baseURL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

export async function login(request: LoginRequest): Promise<LoginResponse> {
  return getData(apiClient.post<ApiResponse<LoginResponse>>('/auth/login', request))
}

export async function register(request: RegisterRequest): Promise<LoginResponse> {
  return getData(apiClient.post<ApiResponse<LoginResponse>>('/auth/register', request))
}

export async function fetchCurrentUser(): Promise<UserProfile> {
  return getData(apiClient.get<ApiResponse<UserProfile>>('/auth/me'))
}

export async function fetchMyBorrowStats(): Promise<ReaderBorrowStats> {
  return getData(apiClient.get<ApiResponse<ReaderBorrowStats>>('/auth/me/stats'))
}

export async function changePassword(request: ChangePasswordRequest): Promise<string> {
  return getData(apiClient.put<ApiResponse<string>>('/auth/password', request))
}

export async function updateProfile(request: UpdateProfileRequest): Promise<UserProfile> {
  return getData(apiClient.put<ApiResponse<UserProfile>>('/auth/profile', request))
}

export async function resetPassword(request: ForgotPasswordRequest): Promise<string> {
  return getData(apiClient.post<ApiResponse<string>>('/auth/reset-password', request))
}

export async function refreshAccessToken(refreshToken: string): Promise<RefreshTokenResponse> {
  const { data } = await authHttp.post<ApiResponse<RefreshTokenResponse>>('/auth/refresh', {
    refreshToken,
  })
  if (!data || data.code !== 0 || !data.data?.token) {
    throw new ApiError(data?.code ?? 401, data?.message ?? 'refresh token 无效或已过期')
  }
  return data.data
}

export async function logoutSession(refreshToken: string | null | undefined): Promise<void> {
  if (!refreshToken) return
  try {
    await authHttp.post('/auth/logout', { refreshToken })
  } catch {
    // 退出时忽略服务端错误
  }
}
