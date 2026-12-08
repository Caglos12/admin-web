import { http } from '@/shared/api/http'
import type { ApiResponse } from '@/shared/api/types'
import type { AuthTokensResponse, AuthUser, LoginInput, MenuItem } from '../domain/auth.types'

export const authApi = {
  async login(input: LoginInput): Promise<AuthTokensResponse> {
    const { data } = await http.post<ApiResponse<AuthTokensResponse>>('/auth/login', { ...input, device_name: 'web' })
    return data.data
  },

  async logout(): Promise<void> {
    await http.post('/auth/logout')
  },

  async logoutAll(): Promise<void> {
    await http.post('/auth/logout-all')
  },

  async me(): Promise<AuthUser> {
    const { data } = await http.get<ApiResponse<AuthUser>>('/auth/me')
    return data.data
  },

  async menu(): Promise<MenuItem[]> {
    const { data } = await http.get<ApiResponse<MenuItem[]>>('/auth/menu')
    return data.data
  },
}
