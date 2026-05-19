import { useEffect } from 'react'
import { Form, Input, InputNumber, DatePicker, Modal, message, Tag } from 'antd'
import SearchForm from '@shared/components/SearchForm'
import DataTable from '@shared/components/DataTable'
import PageHeader from '@shared/components/PageHeader'
import useTableData from '@core/hooks/useTableData'
import useModal from '@core/hooks/useModal'
import { materialReceiveApi } from '../api/materialApi'
import { formatDate } from '@core/utils/formatters'
import dayjs from 'dayjs'

const columns = [
  { title: '입고번호', dataIndex: 'receive_no', width: 140 },
  { title: '입고일자', dataIndex: 'receive_date', width: 110, render: formatDate },
  { title: '품목코드', dataIndex: 'item_code', width: 110 },
  { title: '품목명', dataIndex: 'item_name', width: 180 },
  { title: '입고수량', dataIndex: 'receive_qty', width: 100, align: 'right' },
  { title: '단위', dataIndex: 'unit', width: 70 },
  { title: '공급업체', dataIndex: 'supplier_name', width: 150 },
  { title: '처리상태', dataIndex: 'status', width: 100, align: 'center',
    render: (v) => <Tag color={v === 'COMPLETED' ? 'green' : 'orange'}>{v === 'COMPLETED' ? '완료' : '대기'}</Tag> },
]

function MaterialReceivePage() {
  const modal = useModal()
  const [form] = Form.useForm()
  const { data, loading, pagination, fetchData, handleTableChange, handleSearch, handleReset } =
    useTableData((params) => materialReceiveApi.getList(params))

  useEffect(() => { fetchData() }, [])

  useEffect(() => {
    if (modal.visible && modal.isEdit) {
      form.setFieldsValue({ ...modal.selectedData, receive_date: modal.selectedData?.receive_date ? dayjs(modal.selectedData.receive_date) : null })
    } else {
      form.resetFields()
      form.setFieldsValue({ receive_date: dayjs(), status: 'PENDING' })
    }
  }, [modal.visible])

  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      const payload = { ...values, receive_date: values.receive_date?.format('YYYY-MM-DD') }
      if (modal.isEdit) { await materialReceiveApi.update(modal.selectedData.id, payload); message.success('수정되었습니다.') }
      else { await materialReceiveApi.create(payload); message.success('등록되었습니다.') }
      modal.close(); fetchData()
    } catch (error) {
      if (error?.errorFields) return
      message.error(error.message)
    }
  }

  const handleDelete = async (record) => {
    try { await materialReceiveApi.delete(record.id); message.success('삭제되었습니다.'); fetchData() }
    catch (error) { message.error(error.message) }
  }

  return (
    <div className="page-container">
      <PageHeader title="자재입고" description="자재 입고 내역을 등록하고 관리합니다." />
      <SearchForm onSearch={handleSearch} onReset={handleReset}>
        <Form.Item name="receive_no" label="입고번호"><Input placeholder="입고번호" /></Form.Item>
        <Form.Item name="item_name" label="품목명"><Input placeholder="품목명" /></Form.Item>
        <Form.Item name="receive_date" label="입고일자"><DatePicker style={{ width: '100%' }} /></Form.Item>
      </SearchForm>
      <DataTable columns={columns} dataSource={data} loading={loading} pagination={pagination}
        onChange={handleTableChange} onAdd={modal.openCreate} onEdit={modal.openEdit}
        onDelete={handleDelete} rowKey="id" />
      <Modal title={modal.isEdit ? '입고 수정' : '입고 등록'} open={modal.visible}
        onOk={handleSave} onCancel={modal.close} okText="저장" cancelText="취소">
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="receive_date" label="입고일자" rules={[{ required: true }]}><DatePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="item_code" label="품목코드" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="receive_qty" label="입고수량" rules={[{ required: true }]}><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="supplier_name" label="공급업체"><Input /></Form.Item>
          <Form.Item name="remark" label="비고"><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default MaterialReceivePage
