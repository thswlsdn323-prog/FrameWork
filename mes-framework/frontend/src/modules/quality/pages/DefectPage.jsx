import { useEffect } from 'react'
import { Form, Input, InputNumber, DatePicker, Modal, message } from 'antd'
import SearchForm from '@shared/components/SearchForm'
import DataTable from '@shared/components/DataTable'
import PageHeader from '@shared/components/PageHeader'
import useTableData from '@core/hooks/useTableData'
import useModal from '@core/hooks/useModal'
import { defectApi } from '../api/qualityApi'
import { formatDate, formatNumber } from '@core/utils/formatters'
import dayjs from 'dayjs'

const columns = [
  { title: '불량번호', dataIndex: 'defect_no', width: 140 },
  { title: '발생일자', dataIndex: 'defect_date', width: 110, render: formatDate },
  { title: '품목명', dataIndex: 'item_name', width: 180 },
  { title: '공정명', dataIndex: 'process_name', width: 120 },
  { title: '불량유형', dataIndex: 'defect_type', width: 120 },
  { title: '불량수량', dataIndex: 'defect_qty', width: 100, align: 'right', render: formatNumber },
  { title: '불량원인', dataIndex: 'defect_cause', width: 200 },
  { title: '조치내용', dataIndex: 'action_taken', width: 200 },
]

function DefectPage() {
  const modal = useModal()
  const [form] = Form.useForm()
  const { data, loading, pagination, fetchData, handleTableChange, handleSearch, handleReset } =
    useTableData((params) => defectApi.getList(params))

  useEffect(() => { fetchData() }, [])

  useEffect(() => {
    if (modal.visible && modal.isEdit) {
      form.setFieldsValue({ ...modal.selectedData, defect_date: modal.selectedData?.defect_date ? dayjs(modal.selectedData.defect_date) : null })
    } else { form.resetFields(); form.setFieldsValue({ defect_date: dayjs() }) }
  }, [modal.visible])

  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      const payload = { ...values, defect_date: values.defect_date?.format('YYYY-MM-DD') }
      if (modal.isEdit) { await defectApi.update(modal.selectedData.id, payload); message.success('수정되었습니다.') }
      else { await defectApi.create(payload); message.success('등록되었습니다.') }
      modal.close(); fetchData()
    } catch (error) {
      if (error?.errorFields) return; message.error(error.message)
    }
  }

  const handleDelete = async (record) => {
    try { await defectApi.delete(record.id); message.success('삭제되었습니다.'); fetchData() }
    catch (error) { message.error(error.message) }
  }

  return (
    <div className="page-container">
      <PageHeader title="불량관리" description="생산 불량 발생 내역 및 조치 사항을 관리합니다." />
      <SearchForm onSearch={handleSearch} onReset={handleReset}>
        <Form.Item name="defect_no" label="불량번호"><Input placeholder="불량번호" /></Form.Item>
        <Form.Item name="item_name" label="품목명"><Input placeholder="품목명" /></Form.Item>
        <Form.Item name="defect_date" label="발생일자"><DatePicker style={{ width: '100%' }} /></Form.Item>
      </SearchForm>
      <DataTable columns={columns} dataSource={data} loading={loading} pagination={pagination}
        onChange={handleTableChange} onAdd={modal.openCreate} onEdit={modal.openEdit}
        onDelete={handleDelete} rowKey="id" />
      <Modal title={modal.isEdit ? '불량 수정' : '불량 등록'} open={modal.visible}
        onOk={handleSave} onCancel={modal.close} okText="저장" cancelText="취소" width={600}>
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="defect_date" label="발생일자" rules={[{ required: true }]}><DatePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="item_code" label="품목코드" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="process_code" label="공정코드"><Input /></Form.Item>
          <Form.Item name="defect_type" label="불량유형" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="defect_qty" label="불량수량" rules={[{ required: true }]}><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="defect_cause" label="불량원인"><Input.TextArea rows={2} /></Form.Item>
          <Form.Item name="action_taken" label="조치내용"><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default DefectPage
