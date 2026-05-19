/**
 * 페이지네이션 유틸리티
 */

// 페이지네이션 파라미터 파싱
const parsePagination = (query) => {
  const page = Math.max(parseInt(query.page) || 1, 1)
  const pageSize = Math.min(parseInt(query.pageSize) || 20, 100)
  const offset = (page - 1) * pageSize
  return { page, pageSize, offset, limit: pageSize }
}

// WHERE 절 빌더 (동적 필터)
const buildWhereClause = (filters) => {
  const conditions = []
  const values = []
  let paramIndex = 1

  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== null && value !== '') {
      if (typeof value === 'string' && value.includes('%')) {
        conditions.push(`${key} ILIKE $${paramIndex}`)
      } else {
        conditions.push(`${key} = $${paramIndex}`)
      }
      values.push(value)
      paramIndex++
    }
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
  return { whereClause, values, paramIndex }
}

module.exports = { parsePagination, buildWhereClause }
