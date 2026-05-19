const express = require('express')
const router = express.Router()
const pool = require('../../config/db')
const createCrudController = require('../../shared/utils/crudController')
const { authenticate } = require('../../middleware/auth')

const receiveCtrl = createCrudController(pool, 'mat_receives', {
  searchColumns: ['receive_no', 'item_name', 'supplier_name'],
  orderBy: 'receive_date DESC, id DESC',
})

const stockCtrl = createCrudController(pool, 'mat_stocks', {
  searchColumns: ['item_code', 'item_name'],
  orderBy: 'item_code ASC',
})

router.use(authenticate)

router.get('/receives', receiveCtrl.getList)
router.get('/receives/:id', receiveCtrl.getById)
router.post('/receives', receiveCtrl.create)
router.put('/receives/:id', receiveCtrl.update)
router.delete('/receives/:id', receiveCtrl.remove)

router.get('/stocks', stockCtrl.getList)
router.get('/stocks/:id', stockCtrl.getById)

module.exports = router
