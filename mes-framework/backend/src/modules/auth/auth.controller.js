const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const pool = require('../../config/db')
const { success, error } = require('../../shared/utils/response')

const login = async (req, res, next) => {
  try {
    const { username, password } = req.body
    if (!username || !password) {
      return error(res, '아이디와 비밀번호를 입력하세요.', 400)
    }

    const result = await pool.query(
      'SELECT * FROM sys_users WHERE username = $1 AND use_yn = $2',
      [username, 'Y']
    )

    if (result.rows.length === 0) {
      return error(res, '아이디 또는 비밀번호가 올바르지 않습니다.', 401)
    }

    const user = result.rows[0]
    const isPasswordValid = await bcrypt.compare(password, user.password_hash)
    if (!isPasswordValid) {
      return error(res, '아이디 또는 비밀번호가 올바르지 않습니다.', 401)
    }

    // 마지막 로그인 시간 업데이트
    await pool.query('UPDATE sys_users SET last_login_at = NOW() WHERE id = $1', [user.id])

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
    )

    return success(res, {
      token,
      user: { id: user.id, username: user.username, name: user.name, role: user.role },
    })
  } catch (err) {
    next(err)
  }
}

const getMe = async (req, res, next) => {
  try {
    const result = await pool.query(
      'SELECT id, username, name, email, role FROM sys_users WHERE id = $1',
      [req.user.id]
    )
    if (result.rows.length === 0) {
      return error(res, '사용자를 찾을 수 없습니다.', 404)
    }
    return success(res, result.rows[0])
  } catch (err) {
    next(err)
  }
}

const logout = (req, res) => {
  return success(res, null, '로그아웃 되었습니다.')
}

module.exports = { login, getMe, logout }
