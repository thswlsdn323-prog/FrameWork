const { Pool } = require('pg')

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'mes_db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
  max: 20,                    // 최대 연결 수
  idleTimeoutMillis: 30000,   // 유휴 연결 타임아웃
  connectionTimeoutMillis: 5000,
})

pool.on('error', (err) => {
  console.error('PostgreSQL 연결 오류:', err)
  process.exit(-1)
})

// 연결 테스트
pool.connect((err, client, release) => {
  if (err) {
    console.error('PostgreSQL 연결 실패:', err.message)
  } else {
    console.log('✅ PostgreSQL 연결 성공')
    release()
  }
})

module.exports = pool
