import dayjs from 'dayjs'

/**
 * 공통 포맷 유틸리티
 */

// 날짜 포맷
export const formatDate = (date, format = 'YYYY-MM-DD') => {
  if (!date) return '-'
  return dayjs(date).format(format)
}

// 날짜시간 포맷
export const formatDateTime = (date) => {
  if (!date) return '-'
  return dayjs(date).format('YYYY-MM-DD HH:mm:ss')
}

// 숫자 천 단위 콤마
export const formatNumber = (num) => {
  if (num === null || num === undefined) return '-'
  return Number(num).toLocaleString('ko-KR')
}

// 소수점 포맷
export const formatDecimal = (num, digits = 2) => {
  if (num === null || num === undefined) return '-'
  return Number(num).toFixed(digits)
}

// 퍼센트 포맷
export const formatPercent = (num, digits = 1) => {
  if (num === null || num === undefined) return '-'
  return `${Number(num).toFixed(digits)}%`
}

// 사용 여부 텍스트
export const formatUseYn = (yn) => (yn === 'Y' || yn === true ? '사용' : '미사용')

// 상태 코드 변환
export const getStatusColor = (status) => {
  const colorMap = {
    ACTIVE: 'green',
    INACTIVE: 'red',
    PENDING: 'orange',
    COMPLETED: 'blue',
    CANCELLED: 'default',
    IN_PROGRESS: 'processing',
    PASS: 'green',
    FAIL: 'red',
  }
  return colorMap[status] || 'default'
}
