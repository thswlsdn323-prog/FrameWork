const express = require('express')
const router = express.Router()
const pool = require('../../config/db')
const bcrypt = require('bcryptjs')
const createCrudController = require('../../shared/utils/crudController')
const { authenticate, authorize } = require('../../middleware/auth')
const { success, error } = require('../../shared/utils/response')

const userCtrl = createCrudController(pool, 'sys_users', {
  searchColumns: ['username', 'name'],
  orderBy: 'created_at DESC',
})

router.use(authenticate)

// 사용자 CRUD (관리자만)
router.get('/users', authorize('ADMIN', 'MANAGER'), userCtrl.getList)
router.get('/users/:id', authorize('ADMIN'), userCtrl.getById)
router.put('/users/:id', authorize('ADMIN'), userCtrl.update)
router.delete('/users/:id', authorize('ADMIN'), userCtrl.remove)

// 사용자 등록 (비밀번호 해시 포함)
router.post('/users', authorize('ADMIN'), async (req, res, next) => {
  try {
    const { password, ...rest } = req.body
    const password_hash = await bcrypt.hash(password, 12)
    const data = { ...rest, password_hash }
    const columns = Object.keys(data)
    const values = Object.values(data)
    const placeholders = values.map((_, i) => `$${i + 1}`)
    const sql = `INSERT INTO sys_users (${columns.join(', ')}, created_by, updated_by)
                 VALUES (${placeholders.join(', ')}, $${values.length + 1}, $${values.length + 2}) RETURNING id, username, name, email, role`
    const result = await pool.query(sql, [...values, req.user.username, req.user.username])
    return success(res, result.rows[0], '등록되었습니다.', 201)
  } catch (err) {
    next(err)
  }
})

// 메뉴 권한 조회
router.get('/menu-auth/by-role/:role', async (req, res, next) => {
  try {
    const result = await pool.query(
      'SELECT menu_keys FROM sys_menu_auth WHERE role = $1',
      [req.params.role]
    )
    return success(res, result.rows[0] || { menu_keys: [] })
  } catch (err) { next(err) }
})

// 메뉴 권한 저장
router.post('/menu-auth/save', authorize('ADMIN'), async (req, res, next) => {
  try {
    const { role, menu_keys } = req.body
    await pool.query(
      `INSERT INTO sys_menu_auth (role, menu_keys, updated_by)
       VALUES ($1, $2, $3)
       ON CONFLICT (role) DO UPDATE SET menu_keys = $2, updated_at = NOW(), updated_by = $3`,
      [role, JSON.stringify(menu_keys), req.user.username]
    )
    return success(res, null, '권한이 저장되었습니다.')
  } catch (err) { next(err) }
})

module.exports = router
