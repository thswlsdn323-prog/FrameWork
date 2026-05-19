require('dotenv').config()
const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const morgan = require('morgan')

const { errorHandler, notFound } = require('./middleware/errorHandler')

// 라우터 임포트
const authRoutes = require('./modules/auth/auth.routes')
const masterRoutes = require('./modules/master/master.routes')
const materialRoutes = require('./modules/material/material.routes')
const productionRoutes = require('./modules/production/production.routes')
const productRoutes = require('./modules/product/product.routes')
const qualityRoutes = require('./modules/quality/quality.routes')
const systemRoutes = require('./modules/system/system.routes')

const app = express()

// ─── 미들웨어 ─────────────────────────────────────
app.use(helmet())
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
}))
app.use(morgan('dev'))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// ─── 라우터 등록 ──────────────────────────────────
app.use('/api/auth', authRoutes)
app.use('/api/master', masterRoutes)
app.use('/api/material', materialRoutes)
app.use('/api/production', productionRoutes)
app.use('/api/product', productRoutes)
app.use('/api/quality', qualityRoutes)
app.use('/api/system', systemRoutes)

// 헬스 체크
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// ─── 에러 핸들러 ──────────────────────────────────
app.use(notFound)
app.use(errorHandler)

// ─── 서버 시작 ────────────────────────────────────
const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`🚀 MES API 서버 실행 중 - http://localhost:${PORT}`)
  console.log(`   환경: ${process.env.NODE_ENV || 'development'}`)
})

module.exports = app
