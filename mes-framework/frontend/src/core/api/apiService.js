import axiosInstance from './axiosInstance'

/**
 * 공통 API 서비스 - CRUD 기본 메서드 제공
 * 각 모듈에서 이 클래스를 상속하거나 인스턴스를 생성하여 사용
 */
class ApiService {
  constructor(baseUrl) {
    this.baseUrl = baseUrl
  }

  // 목록 조회
  getList(params = {}) {
    return axiosInstance.get(this.baseUrl, { params })
  }

  // 단건 조회
  getById(id) {
    return axiosInstance.get(`${this.baseUrl}/${id}`)
  }

  // 생성
  create(data) {
    return axiosInstance.post(this.baseUrl, data)
  }

  // 수정
  update(id, data) {
    return axiosInstance.put(`${this.baseUrl}/${id}`, data)
  }

  // 삭제
  delete(id) {
    return axiosInstance.delete(`${this.baseUrl}/${id}`)
  }

  // 커스텀 GET
  customGet(url, params = {}) {
    return axiosInstance.get(`${this.baseUrl}${url}`, { params })
  }

  // 커스텀 POST
  customPost(url, data) {
    return axiosInstance.post(`${this.baseUrl}${url}`, data)
  }
}

export default ApiService
