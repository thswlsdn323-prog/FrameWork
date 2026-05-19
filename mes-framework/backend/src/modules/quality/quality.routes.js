const express = require('express')
const router = express.Router()
const pool = require('../../config/db')
const createCrudController = require('../../shared/utils/crudController')
const { authenticate } = require('../../middleware/auth')

const inspectionCtrl = createCrudController(pool, 'qlt_inspections', {
  searchColumns: ['inspect_no', 'item_name', 'item_code'],
  orderBy: 'inspect_date DESC, id DESC',
})

const defectCtrl = createCrudController(pool, 'qlt_defects', {
  searchColumns: ['defect_no', 'item_name', 'item_code'],
  orderBy: 'defect_date DESC, id DESC',
})

router.use(authenticate)

router.get('/inspections', inspectionCtrl.getList)
router.get('/inspections/:id', inspectionCtrl.getById)
router.post('/inspections', inspectionCtrl.create)
router.put('/inspections/:id', inspectionCtrl.update)
router.delete('/inspections/:id', inspectionCtrl.remove)

router.get('/defects', defectCtrl.getList)
router.get('/defects/:id', defectCtrl.getById)
router.post('/defects', defectCtrl.create)
router.put('/defects/:id', defectCtrl.update)
router.delete('/defects/:id', defectCtrl.remove)

module.exports = router
