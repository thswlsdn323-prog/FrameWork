import axios from 'axios'
import { useAuthStore } from '@core/store/authStore'

const axiosInstance = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// 요청 인터셉터 - JWT 토큰 자동 첨부
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('mes_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// 응답 인터셉터 - 에러 처리
axiosInstance.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const { response, config } = error
    // 로그인 엔드포인트의 401은 강제 이동하지 않음 (잘못된 계정 정보 처리는 LoginPage에서)
    const isLoginRequest = config?.url?.includes('/auth/login')
    if (response?.status === 401 && !isLoginRequest) {
      useAuthStore.getState().logout()
      window.location.href = '/login'
    }
    const message = response?.data?.message || '서버 오류가 발생했습니다.'
    return Promise.reject(new Error(message))
  }
)

export default axiosInstance
