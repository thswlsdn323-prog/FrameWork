import { useEffect } from 'react'
import { Form, Input, InputNumber, DatePicker, Select, Modal, message, Tag } from 'antd'
import SearchForm from '@shared/components/SearchForm'
import DataTable from '@shared/components/DataTable'
import PageHeader from '@shared/components/PageHeader'
import useTableData from '@core/hooks/useTableData'
import useModal from '@core/hooks/useModal'
import { inspectionApi } from '../api/qualityApi'
import { formatDate } from '@core/utils/formatters'
import dayjs from 'dayjs'

const { Option } = Select
const RESULT_MAP = { PASS: '합격', FAIL: '불합격', PENDING: '검사중' }

const columns = [
  { title: '검사번호', dataIndex: 'inspect_no', width: 140 },
  { title: '검사일자', dataIndex: 'inspect_date', width: 110, render: formatDate },
  { title: '품목명', dataIndex: 'item_name', width: 180 },
  { title: '검사유형', dataIndex: 'inspect_type', width: 110 },
  { title: '검사수량', dataIndex: 'inspect_qty', width: 100, align: 'right' },
  { title: '합격수량', dataIndex: 'pass_qty', width: 100, align: 'right' },
  { title: '불합격수량', dataIndex: 'fail_qty', width: 110, align: 'right' },
  { title: '검사결과', dataIndex: 'result', width: 100, align: 'center',
    render: (v) => <Tag color={v === 'PASS' ? 'green' : v === 'FAIL' ? 'red' : 'orange'}>{RESULT_MAP[v] || v}</Tag> },
  { title: '검사자', dataIndex: 'inspector_name', width: 100 },
]

function InspectionPage() {
  const modal = useModal()
  const [form] = Form.useForm()
  const { data, loading, pagination, fetchData, handleTableChange, handleSearch, handleReset } =
    useTableData((params) => inspectionApi.getList(params))

  useEffect(() => { fetchData() }, [])

  useEffect(() => {
    if (modal.visible && modal.isEdit) {
      form.setFieldsValue({ ...modal.selectedData, inspect_date: modal.selectedData?.inspect_date ? dayjs(modal.selectedData.inspect_date) : null })
    } else { form.resetFields(); form.setFieldsValue({ inspect_date: dayjs(), result: 'PENDING' }) }
  }, [modal.visible])

  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      const payload = { ...values, inspect_date: values.inspect_date?.format('YYYY-MM-DD') }
      if (modal.isEdit) { await inspectionApi.update(modal.selectedData.id, payload); message.success('수정되었습니다.') }
      else { await inspectionApi.create(payload); message.success('등록되었습니다.') }
      modal.close(); fetchData()
    } catch (error) {
      if (error?.errorFields) return; message.error(error.message)
    }
  }

  const handleDelete = async (record) => {
    try { await inspectionApi.delete(record.id); message.success('삭제되었습니다.'); fetchData() }
    catch (error) { message.error(error.message) }
  }

  return (
    <div className="page-container">
      <PageHeader title="검사등록" description="입고/공정/출하 검사 결과를 등록하고 관리합니다." />
      <SearchForm onSearch={handleSearch} onReset={handleReset}>
        <Form.Item name="inspect_no" label="검사번호"><Input placeholder="검사번호" /></Form.Item>
        <Form.Item name="item_name" label="품목명"><Input placeholder="품목명" /></Form.Item>
        <Form.Item name="result" label="검사결과">
          <Select placeholder="전체" allowClear>
            {Object.entries(RESULT_MAP).map(([k, v]) => <Option key={k} value={k}>{v}</Option>)}
          </Select>
        </Form.Item>
      </SearchForm>
      <DataTable columns={columns} dataSource={data} loading={loading} pagination={pagination}
        onChange={handleTableChange} onAdd={modal.openCreate} onEdit={modal.openEdit}
        onDelete={handleDelete} rowKey="id" />
      <Modal title={modal.isEdit ? '검사 수정' : '검사 등록'} open={modal.visible}
        onOk={handleSave} onCancel={modal.close} okText="저장" cancelText="취소" width={600}>
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="inspect_date" label="검사일자" rules={[{ required: true }]}><DatePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="item_code" label="품목코드" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="inspect_type" label="검사유형"><Input placeholder="입고/공정/출하" /></Form.Item>
          <Form.Item name="inspect_qty" label="검사수량" rules={[{ required: true }]}><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="pass_qty" label="합격수량"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="fail_qty" label="불합격수량"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="result" label="검사결과" rules={[{ required: true }]}>
            <Select>{Object.entries(RESULT_MAP).map(([k, v]) => <Option key={k} value={k}>{v}</Option>)}</Select>
          </Form.Item>
          <Form.Item name="inspector_name" label="검사자"><Input /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default InspectionPage
