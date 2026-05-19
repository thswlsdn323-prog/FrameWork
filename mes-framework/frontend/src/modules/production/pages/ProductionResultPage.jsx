import { useEffect } from 'react'
import { Form, Input, InputNumber, DatePicker, Modal, message } from 'antd'
import SearchForm from '@shared/components/SearchForm'
import DataTable from '@shared/components/DataTable'
import PageHeader from '@shared/components/PageHeader'
import useTableData from '@core/hooks/useTableData'
import useModal from '@core/hooks/useModal'
import { productionResultApi } from '../api/productionApi'
import { formatDate, formatNumber } from '@core/utils/formatters'
import dayjs from 'dayjs'

const columns = [
  { title: '실적번호', dataIndex: 'result_no', width: 140 },
  { title: '실적일자', dataIndex: 'result_date', width: 110, render: formatDate },
  { title: '작업지시번호', dataIndex: 'order_no', width: 140 },
  { title: '품목명', dataIndex: 'item_name', width: 180 },
  { title: '공정명', dataIndex: 'process_name', width: 120 },
  { title: '생산수량', dataIndex: 'produce_qty', width: 100, align: 'right', render: formatNumber },
  { title: '불량수량', dataIndex: 'defect_qty', width: 100, align: 'right', render: formatNumber },
  { title: '양품수량', dataIndex: 'good_qty', width: 100, align: 'right', render: formatNumber },
  { title: '작업자', dataIndex: 'worker_name', width: 100 },
]

function ProductionResultPage() {
  const modal = useModal()
  const [form] = Form.useForm()
  const { data, loading, pagination, fetchData, handleTableChange, handleSearch, handleReset } =
    useTableData((params) => productionResultApi.getList(params))

  useEffect(() => { fetchData() }, [])

  useEffect(() => {
    if (modal.visible && modal.isEdit) {
      form.setFieldsValue({ ...modal.selectedData, result_date: modal.selectedData?.result_date ? dayjs(modal.selectedData.result_date) : null })
    } else { form.resetFields(); form.setFieldsValue({ result_date: dayjs(), defect_qty: 0 }) }
  }, [modal.visible])

  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      const payload = { ...values, result_date: values.result_date?.format('YYYY-MM-DD') }
      if (modal.isEdit) { await productionResultApi.update(modal.selectedData.id, payload); message.success('수정되었습니다.') }
      else { await productionResultApi.create(payload); message.success('등록되었습니다.') }
      modal.close(); fetchData()
    } catch (error) {
      if (error?.errorFields) return; message.error(error.message)
    }
  }

  const handleDelete = async (record) => {
    try { await productionResultApi.delete(record.id); message.success('삭제되었습니다.'); fetchData() }
    catch (error) { message.error(error.message) }
  }

  return (
    <div className="page-container">
      <PageHeader title="생산실적" description="생산 작업 실적을 등록하고 관리합니다." />
      <SearchForm onSearch={handleSearch} onReset={handleReset}>
        <Form.Item name="order_no" label="작업지시번호"><Input placeholder="작업지시번호" /></Form.Item>
        <Form.Item name="result_date" label="실적일자"><DatePicker style={{ width: '100%' }} /></Form.Item>
      </SearchForm>
      <DataTable columns={columns} dataSource={data} loading={loading} pagination={pagination}
        onChange={handleTableChange} onAdd={modal.openCreate} onEdit={modal.openEdit}
        onDelete={handleDelete} rowKey="id" />
      <Modal title={modal.isEdit ? '실적 수정' : '실적 등록'} open={modal.visible}
        onOk={handleSave} onCancel={modal.close} okText="저장" cancelText="취소" width={600}>
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="order_no" label="작업지시번호" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="result_date" label="실적일자" rules={[{ required: true }]}><DatePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="produce_qty" label="생산수량" rules={[{ required: true }]}><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="defect_qty" label="불량수량"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="worker_name" label="작업자"><Input /></Form.Item>
          <Form.Item name="remark" label="비고"><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default ProductionResultPage
