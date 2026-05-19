const express = require('express')
const router = express.Router()
const pool = require('../../config/db')
const createCrudController = require('../../shared/utils/crudController')
const { authenticate } = require('../../middleware/auth')

const orderCtrl = createCrudController(pool, 'pro_orders', {
  searchColumns: ['order_no', 'item_name', 'item_code'],
  orderBy: 'order_date DESC, id DESC',
})

const resultCtrl = createCrudController(pool, 'pro_results', {
  searchColumns: ['result_no', 'order_no'],
  orderBy: 'result_date DESC, id DESC',
})

router.use(authenticate)

router.get('/orders', orderCtrl.getList)
router.get('/orders/:id', orderCtrl.getById)
router.post('/orders', orderCtrl.create)
router.put('/orders/:id', orderCtrl.update)
router.delete('/orders/:id', orderCtrl.remove)

router.get('/results', resultCtrl.getList)
router.get('/results/:id', resultCtrl.getById)
router.post('/results', resultCtrl.create)
router.put('/results/:id', resultCtrl.update)
router.delete('/results/:id', resultCtrl.remove)

module.exports = router
