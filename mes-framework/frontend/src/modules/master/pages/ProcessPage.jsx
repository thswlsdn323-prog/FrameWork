import { useEffect } from 'react'
import { Form, Input, InputNumber, Modal, message, Tag } from 'antd'
import SearchForm from '@shared/components/SearchForm'
import DataTable from '@shared/components/DataTable'
import PageHeader from '@shared/components/PageHeader'
import useTableData from '@core/hooks/useTableData'
import useModal from '@core/hooks/useModal'
import { processApi } from '../api/masterApi'

const columns = [
  { title: '공정코드', dataIndex: 'process_code', width: 120 },
  { title: '공정명', dataIndex: 'process_name', width: 200 },
  { title: '공정유형', dataIndex: 'process_type', width: 120 },
  { title: '순서', dataIndex: 'seq', width: 80, align: 'center' },
  { title: '표준시간(분)', dataIndex: 'std_time', width: 120, align: 'right' },
  { title: '담당부서', dataIndex: 'dept_name', width: 120 },
  { title: '사용여부', dataIndex: 'use_yn', width: 90, align: 'center',
    render: (v) => <Tag color={v === 'Y' ? 'green' : 'red'}>{v === 'Y' ? '사용' : '미사용'}</Tag> },
]

function ProcessPage() {
  const modal = useModal()
  const [form] = Form.useForm()
  const { data, loading, pagination, fetchData, handleTableChange, handleSearch, handleReset } =
    useTableData((params) => processApi.getList(params))

  useEffect(() => { fetchData() }, [])

  useEffect(() => {
    if (modal.visible && modal.isEdit) form.setFieldsValue(modal.selectedData)
    else { form.resetFields(); form.setFieldsValue({ use_yn: 'Y', seq: 1 }) }
  }, [modal.visible])

  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      if (modal.isEdit) { await processApi.update(modal.selectedData.id, values); message.success('수정되었습니다.') }
      else { await processApi.create(values); message.success('등록되었습니다.') }
      modal.close(); fetchData()
    } catch (error) {
      if (error?.errorFields) return
      message.error(error.message)
    }
  }

  const handleDelete = async (record) => {
    try { await processApi.delete(record.id); message.success('삭제되었습니다.'); fetchData() }
    catch (error) { message.error(error.message) }
  }

  return (
    <div className="page-container">
      <PageHeader title="공정등록" description="생산 공정 순서 및 표준시간 기준 정보를 관리합니다." />
      <SearchForm onSearch={handleSearch} onReset={handleReset}>
        <Form.Item name="process_code" label="공정코드"><Input placeholder="공정코드" /></Form.Item>
        <Form.Item name="process_name" label="공정명"><Input placeholder="공정명" /></Form.Item>
      </SearchForm>
      <DataTable columns={columns} dataSource={data} loading={loading} pagination={pagination}
        onChange={handleTableChange} onAdd={modal.openCreate} onEdit={modal.openEdit}
        onDelete={handleDelete} rowKey="id" />
      <Modal title={modal.isEdit ? '공정 수정' : '공정 등록'} open={modal.visible}
        onOk={handleSave} onCancel={modal.close} okText="저장" cancelText="취소">
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="process_code" label="공정코드" rules={[{ required: true }]}>
            <Input disabled={modal.isEdit} />
          </Form.Item>
          <Form.Item name="process_name" label="공정명" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="process_type" label="공정유형"><Input /></Form.Item>
          <Form.Item name="seq" label="순서"><InputNumber min={1} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="std_time" label="표준시간(분)"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="dept_name" label="담당부서"><Input /></Form.Item>
          <Form.Item name="use_yn" label="사용여부" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default ProcessPage
