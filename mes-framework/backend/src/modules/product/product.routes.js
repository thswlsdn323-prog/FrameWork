const express = require('express')
const router = express.Router()
const pool = require('../../config/db')
const createCrudController = require('../../shared/utils/crudController')
const { authenticate } = require('../../middleware/auth')

const productCtrl = createCrudController(pool, 'prd_products', {
  searchColumns: ['product_code', 'product_name'],
  orderBy: 'product_code ASC',
})

const shipmentCtrl = createCrudController(pool, 'prd_shipments', {
  searchColumns: ['shipment_no', 'product_name', 'customer_name'],
  orderBy: 'shipment_date DESC, id DESC',
})

router.use(authenticate)

router.get('/products', productCtrl.getList)
router.get('/products/:id', productCtrl.getById)
router.post('/products', productCtrl.create)
router.put('/products/:id', productCtrl.update)
router.delete('/products/:id', productCtrl.remove)

router.get('/shipments', shipmentCtrl.getList)
router.get('/shipments/:id', shipmentCtrl.getById)
router.post('/shipments', shipmentCtrl.create)
router.put('/shipments/:id', shipmentCtrl.update)
router.delete('/shipments/:id', shipmentCtrl.remove)

module.exports = router
