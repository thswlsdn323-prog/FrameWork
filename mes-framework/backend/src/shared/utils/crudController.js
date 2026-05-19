const { success, successList, error } = require('./response')
const { parsePagination } = require('./pagination')

/**
 * 공통 CRUD 컨트롤러 팩토리
 * 각 모듈에서 테이블명과 컬럼 설정을 넘기면 기본 CRUD를 자동 생성
 */
const createCrudController = (pool, tableName, options = {}) => {
  const {
    searchColumns = [],   // ILIKE 검색 컬럼 목록
    orderBy = 'created_at DESC',
    softDelete = false,   // 소프트 삭제 여부
  } = options

  // 목록 조회 (페이지네이션 + 검색)
  const getList = async (req, res, next) => {
    try {
      const { page, pageSize, offset, limit } = parsePagination(req.query)

      // 동적 검색 조건 생성
      const conditions = []
      const values = []
      let paramIdx = 1

      if (softDelete) {
        conditions.push(`deleted_at IS NULL`)
      }

      for (const col of searchColumns) {
        const val = req.query[col]
        if (val) {
          conditions.push(`${col} ILIKE $${paramIdx}`)
          values.push(`%${val}%`)
          paramIdx++
        }
      }

      // 정확한 일치 조건 (검색 컬럼 외 쿼리 파라미터)
      const exactColumns = Object.keys(req.query).filter(
        (k) => !['page', 'pageSize', ...searchColumns].includes(k)
      )
      for (const col of exactColumns) {
        const val = req.query[col]
        if (val) {
          conditions.push(`${col} = $${paramIdx}`)
          values.push(val)
          paramIdx++
        }
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
      const countSql = `SELECT COUNT(*) FROM ${tableName} ${whereClause}`
      const dataSql = `SELECT * FROM ${tableName} ${whereClause} ORDER BY ${orderBy} LIMIT $${paramIdx} OFFSET $${paramIdx + 1}`

      const [countResult, dataResult] = await Promise.all([
        pool.query(countSql, values),
        pool.query(dataSql, [...values, limit, offset]),
      ])

      return successList(res, dataResult.rows, parseInt(countResult.rows[0].count), page, pageSize)
    } catch (err) {
      next(err)
    }
  }

  // 단건 조회
  const getById = async (req, res, next) => {
    try {
      const { id } = req.params
      const result = await pool.query(`SELECT * FROM ${tableName} WHERE id = $1`, [id])
      if (result.rows.length === 0) return error(res, '데이터를 찾을 수 없습니다.', 404)
      return success(res, result.rows[0])
    } catch (err) {
      next(err)
    }
  }

  // 생성
  const create = async (req, res, next) => {
    try {
      const data = req.body
      const columns = Object.keys(data)
      const values = Object.values(data)
      const placeholders = values.map((_, i) => `$${i + 1}`)

      const sql = `
        INSERT INTO ${tableName} (${columns.join(', ')}, created_by, updated_by)
        VALUES (${placeholders.join(', ')}, $${values.length + 1}, $${values.length + 2})
        RETURNING *
      `
      const result = await pool.query(sql, [...values, req.user.username, req.user.username])
      return success(res, result.rows[0], '등록되었습니다.', 201)
    } catch (err) {
      next(err)
    }
  }

  // 수정
  const update = async (req, res, next) => {
    try {
      const { id } = req.params
      const data = req.body
      const columns = Object.keys(data)
      const values = Object.values(data)
      const setClause = columns.map((col, i) => `${col} = $${i + 1}`).join(', ')

      const sql = `
        UPDATE ${tableName}
        SET ${setClause}, updated_at = NOW(), updated_by = $${values.length + 1}
        WHERE id = $${values.length + 2}
        RETURNING *
      `
      const result = await pool.query(sql, [...values, req.user.username, id])
      if (result.rows.length === 0) return error(res, '데이터를 찾을 수 없습니다.', 404)
      return success(res, result.rows[0], '수정되었습니다.')
    } catch (err) {
      next(err)
    }
  }

  // 삭제
  const remove = async (req, res, next) => {
    try {
      const { id } = req.params
      let sql
      if (softDelete) {
        sql = `UPDATE ${tableName} SET deleted_at = NOW(), deleted_by = $2 WHERE id = $1 RETURNING id`
        await pool.query(sql, [id, req.user.username])
      } else {
        sql = `DELETE FROM ${tableName} WHERE id = $1 RETURNING id`
        await pool.query(sql, [id])
      }
      return success(res, null, '삭제되었습니다.')
    } catch (err) {
      next(err)
    }
  }

  return { getList, getById, create, update, remove }
}

module.exports = createCrudController
