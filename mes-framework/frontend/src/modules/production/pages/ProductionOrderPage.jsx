import { useEffect } from 'react'
import { Form, Input, InputNumber, DatePicker, Select, Modal, message, Tag } from 'antd'
import SearchForm from '@shared/components/SearchForm'
import DataTable from '@shared/components/DataTable'
import PageHeader from '@shared/components/PageHeader'
import useTableData from '@core/hooks/useTableData'
import useModal from '@core/hooks/useModal'
import { productionOrderApi } from '../api/productionApi'
import { formatDate } from '@core/utils/formatters'
import { getStatusColor } from '@core/utils/formatters'
import dayjs from 'dayjs'

const { Option } = Select

const STATUS_MAP = { PENDING: '대기', IN_PROGRESS: '진행중', COMPLETED: '완료', CANCELLED: '취소' }

const columns = [
  { title: '작업지시번호', dataIndex: 'order_no', width: 140 },
  { title: '지시일자', dataIndex: 'order_date', width: 110, render: formatDate },
  { title: '완료예정일', dataIndex: 'due_date', width: 110, render: formatDate },
  { title: '품목코드', dataIndex: 'item_code', width: 110 },
  { title: '품목명', dataIndex: 'item_name', width: 180 },
  { title: '지시수량', dataIndex: 'order_qty', width: 100, align: 'right' },
  { title: '완료수량', dataIndex: 'complete_qty', width: 100, align: 'right' },
  { title: '공정명', dataIndex: 'process_name', width: 120 },
  { title: '상태', dataIndex: 'status', width: 90, align: 'center',
    render: (v) => <Tag color={getStatusColor(v)}>{STATUS_MAP[v] || v}</Tag> },
]

function ProductionOrderPage() {
  const modal = useModal()
  const [form] = Form.useForm()
  const { data, loading, pagination, fetchData, handleTableChange, handleSearch, handleReset } =
    useTableData((params) => productionOrderApi.getList(params))

  useEffect(() => { fetchData() }, [])

  useEffect(() => {
    if (modal.visible && modal.isEdit) {
      form.setFieldsValue({
        ...modal.selectedData,
        order_date: modal.selectedData?.order_date ? dayjs(modal.selectedData.order_date) : null,
        due_date: modal.selectedData?.due_date ? dayjs(modal.selectedData.due_date) : null,
      })
    } else {
      form.resetFields()
      form.setFieldsValue({ order_date: dayjs(), status: 'PENDING' })
    }
  }, [modal.visible])

  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      const payload = {
        ...values,
        order_date: values.order_date?.format('YYYY-MM-DD'),
        due_date: values.due_date?.format('YYYY-MM-DD'),
      }
      if (modal.isEdit) { await productionOrderApi.update(modal.selectedData.id, payload); message.success('수정되었습니다.') }
      else { await productionOrderApi.create(payload); message.success('등록되었습니다.') }
      modal.close(); fetchData()
    } catch (error) {
      if (error?.errorFields) return
      message.error(error.message)
    }
  }

  const handleDelete = async (record) => {
    try { await productionOrderApi.delete(record.id); message.success('삭제되었습니다.'); fetchData() }
    catch (error) { message.error(error.message) }
  }

  return (
    <div className="page-container">
      <PageHeader title="작업지시" description="생산 작업 지시를 등록하고 진행 상태를 관리합니다." />
      <SearchForm onSearch={handleSearch} onReset={handleReset}>
        <Form.Item name="order_no" label="지시번호"><Input placeholder="작업지시번호" /></Form.Item>
        <Form.Item name="item_name" label="품목명"><Input placeholder="품목명" /></Form.Item>
        <Form.Item name="status" label="상태">
          <Select placeholder="전체" allowClear>
            {Object.entries(STATUS_MAP).map(([k, v]) => <Option key={k} value={k}>{v}</Option>)}
          </Select>
        </Form.Item>
      </SearchForm>
      <DataTable columns={columns} dataSource={data} loading={loading} pagination={pagination}
        onChange={handleTableChange} onAdd={modal.openCreate} onEdit={modal.openEdit}
        onDelete={handleDelete} rowKey="id" />
      <Modal title={modal.isEdit ? '작업지시 수정' : '작업지시 등록'} open={modal.visible}
        onOk={handleSave} onCancel={modal.close} okText="저장" cancelText="취소" width={600}>
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="order_date" label="지시일자" rules={[{ required: true }]}><DatePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="due_date" label="완료예정일" rules={[{ required: true }]}><DatePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="item_code" label="품목코드" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="order_qty" label="지시수량" rules={[{ required: true }]}><InputNumber min={1} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="process_code" label="공정코드"><Input /></Form.Item>
          <Form.Item name="status" label="상태" rules={[{ required: true }]}>
            <Select>{Object.entries(STATUS_MAP).map(([k, v]) => <Option key={k} value={k}>{v}</Option>)}</Select>
          </Form.Item>
          <Form.Item name="remark" label="비고"><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default ProductionOrderPage
