import { useEffect } from 'react'
import { Form, Input, InputNumber, DatePicker, Modal, message, Tag } from 'antd'
import SearchForm from '@shared/components/SearchForm'
import DataTable from '@shared/components/DataTable'
import PageHeader from '@shared/components/PageHeader'
import useTableData from '@core/hooks/useTableData'
import useModal from '@core/hooks/useModal'
import { shipmentApi } from '../api/productApi'
import { formatDate, formatNumber, getStatusColor } from '@core/utils/formatters'
import dayjs from 'dayjs'

const STATUS_MAP = { PENDING: '출하대기', COMPLETED: '출하완료', CANCELLED: '취소' }

const columns = [
  { title: '출하번호', dataIndex: 'shipment_no', width: 140 },
  { title: '출하일자', dataIndex: 'shipment_date', width: 110, render: formatDate },
  { title: '제품코드', dataIndex: 'product_code', width: 110 },
  { title: '제품명', dataIndex: 'product_name', width: 180 },
  { title: '출하수량', dataIndex: 'shipment_qty', width: 100, align: 'right', render: formatNumber },
  { title: '거래처명', dataIndex: 'customer_name', width: 150 },
  { title: '납품처', dataIndex: 'delivery_location', width: 150 },
  { title: '상태', dataIndex: 'status', width: 100, align: 'center',
    render: (v) => <Tag color={getStatusColor(v)}>{STATUS_MAP[v] || v}</Tag> },
]

function ShipmentPage() {
  const modal = useModal()
  const [form] = Form.useForm()
  const { data, loading, pagination, fetchData, handleTableChange, handleSearch, handleReset } =
    useTableData((params) => shipmentApi.getList(params))

  useEffect(() => { fetchData() }, [])

  useEffect(() => {
    if (modal.visible && modal.isEdit) {
      form.setFieldsValue({ ...modal.selectedData, shipment_date: modal.selectedData?.shipment_date ? dayjs(modal.selectedData.shipment_date) : null })
    } else { form.resetFields(); form.setFieldsValue({ shipment_date: dayjs(), status: 'PENDING' }) }
  }, [modal.visible])

  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      const payload = { ...values, shipment_date: values.shipment_date?.format('YYYY-MM-DD') }
      if (modal.isEdit) { await shipmentApi.update(modal.selectedData.id, payload); message.success('수정되었습니다.') }
      else { await shipmentApi.create(payload); message.success('등록되었습니다.') }
      modal.close(); fetchData()
    } catch (error) {
      if (error?.errorFields) return; message.error(error.message)
    }
  }

  const handleDelete = async (record) => {
    try { await shipmentApi.delete(record.id); message.success('삭제되었습니다.'); fetchData() }
    catch (error) { message.error(error.message) }
  }

  return (
    <div className="page-container">
      <PageHeader title="출하관리" description="완제품 출하 내역을 등록하고 관리합니다." />
      <SearchForm onSearch={handleSearch} onReset={handleReset}>
        <Form.Item name="shipment_no" label="출하번호"><Input placeholder="출하번호" /></Form.Item>
        <Form.Item name="customer_name" label="거래처명"><Input placeholder="거래처명" /></Form.Item>
        <Form.Item name="shipment_date" label="출하일자"><DatePicker style={{ width: '100%' }} /></Form.Item>
      </SearchForm>
      <DataTable columns={columns} dataSource={data} loading={loading} pagination={pagination}
        onChange={handleTableChange} onAdd={modal.openCreate} onEdit={modal.openEdit}
        onDelete={handleDelete} rowKey="id" />
      <Modal title={modal.isEdit ? '출하 수정' : '출하 등록'} open={modal.visible}
        onOk={handleSave} onCancel={modal.close} okText="저장" cancelText="취소" width={600}>
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="shipment_date" label="출하일자" rules={[{ required: true }]}><DatePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="product_code" label="제품코드" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="shipment_qty" label="출하수량" rules={[{ required: true }]}><InputNumber min={1} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="customer_name" label="거래처명" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="delivery_location" label="납품처"><Input /></Form.Item>
          <Form.Item name="remark" label="비고"><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default ShipmentPage
