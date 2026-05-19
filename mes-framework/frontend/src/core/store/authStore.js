import { create } from 'zustand'
import axiosInstance from '@core/api/axiosInstance'

export const useAuthStore = create((set, get) => ({
  isAuthenticated: false,
  user: null,
  loading: false,

  // 앱 시작 시 토큰 유효성 검사
  checkAuth: async () => {
    const token = localStorage.getItem('mes_token')
    if (!token) {
      set({ isAuthenticated: false, user: null })
      return
    }
    try {
      const res = await axiosInstance.get('/auth/me')
      set({ isAuthenticated: true, user: res.data })
    } catch {
      localStorage.removeItem('mes_token')
      set({ isAuthenticated: false, user: null })
    }
  },

  // 로그인
  login: async (credentials) => {
    set({ loading: true })
    try {
      const res = await axiosInstance.post('/auth/login', credentials)
      localStorage.setItem('mes_token', res.data.token)
      set({ isAuthenticated: true, user: res.data.user, loading: false })
      return { success: true }
    } catch (error) {
      set({ loading: false })
      return { success: false, message: error.message }
    }
  },

  // 로그아웃
  logout: () => {
    localStorage.removeItem('mes_token')
    set({ isAuthenticated: false, user: null })
  },
}))
