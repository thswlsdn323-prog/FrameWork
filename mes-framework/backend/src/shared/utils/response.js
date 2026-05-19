/**
 * 공통 응답 포맷 유틸리티
 */

// 성공 응답
const success = (res, data = null, message = '성공', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  })
}

// 페이지네이션 성공 응답
const successList = (res, list, total, page, pageSize) => {
  return res.status(200).json({
    success: true,
    message: '성공',
    data: {
      list,
      total,
      page: parseInt(page),
      pageSize: parseInt(pageSize),
    },
  })
}

// 에러 응답
const error = (res, message = '서버 오류', statusCode = 500, errors = null) => {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  })
}

// 유효성 검사 실패
const validationError = (res, errors) => {
  return res.status(422).json({
    success: false,
    message: '입력값 오류',
    errors,
  })
}

module.exports = { success, successList, error, validationError }
