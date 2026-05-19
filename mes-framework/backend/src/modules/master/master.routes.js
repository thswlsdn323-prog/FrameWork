const express = require('express')
const router = express.Router()
const pool = require('../../config/db')
const createCrudController = require('../../shared/utils/crudController')
const { authenticate } = require('../../middleware/auth')

// 품목 CRUD
const itemCtrl = createCrudController(pool, 'mas_items', {
  searchColumns: ['item_code', 'item_name'],
  orderBy: 'item_code ASC',
})

// 공정 CRUD
const processCtrl = createCrudController(pool, 'mas_processes', {
  searchColumns: ['process_code', 'process_name'],
  orderBy: 'seq ASC',
})

router.use(authenticate)

// 품목 라우트
router.get('/items', itemCtrl.getList)
router.get('/items/:id', itemCtrl.getById)
router.post('/items', itemCtrl.create)
router.put('/items/:id', itemCtrl.update)
router.delete('/items/:id', itemCtrl.remove)

// 공정 라우트
router.get('/processes', processCtrl.getList)
router.get('/processes/:id', processCtrl.getById)
router.post('/processes', processCtrl.create)
router.put('/processes/:id', processCtrl.update)
router.delete('/processes/:id', processCtrl.remove)

module.exports = router
