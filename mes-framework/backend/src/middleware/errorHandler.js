const { error } = require('../shared/utils/response')

/**
 * 전역 에러 핸들러 미들웨어
 */
const errorHandler = (err, req, res, next) => {
  console.error('[ERROR]', err.message)
  console.error(err.stack)

  // PostgreSQL 에러 처리
  if (err.code === '23505') {
    return error(res, '중복된 데이터가 존재합니다.', 409)
  }
  if (err.code === '23503') {
    return error(res, '참조된 데이터가 존재하여 처리할 수 없습니다.', 409)
  }
  if (err.code === '23502') {
    return error(res, '필수 값이 누락되었습니다.', 400)
  }

  const statusCode = err.statusCode || 500
  const message = err.message || '서버 내부 오류가 발생했습니다.'
  return error(res, message, statusCode)
}

/**
 * 404 핸들러
 */
const notFound = (req, res) => {
  return error(res, `요청한 경로를 찾을 수 없습니다: ${req.originalUrl}`, 404)
}

module.exports = { errorHandler, notFound }
