const jwt = require('jsonwebtoken')
const { error } = require('../shared/utils/response')

/**
 * JWT 인증 미들웨어
 */
const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return error(res, '인증 토큰이 필요합니다.', 401)
  }

  const token = authHeader.split(' ')[1]
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.user = decoded
    next()
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return error(res, '토큰이 만료되었습니다.', 401)
    }
    return error(res, '유효하지 않은 토큰입니다.', 401)
  }
}

/**
 * 역할 기반 접근 제어 미들웨어
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user?.role)) {
      return error(res, '접근 권한이 없습니다.', 403)
    }
    next()
  }
}

module.exports = { authenticate, authorize }
