import { useEffect } from 'react'
import { Form, Input, InputNumber, Select, Modal, message, Tag } from 'antd'
import SearchForm from '@shared/components/SearchForm'
import DataTable from '@shared/components/DataTable'
import PageHeader from '@shared/components/PageHeader'
import useTableData from '@core/hooks/useTableData'
import useModal from '@core/hooks/useModal'
import { productRegisterApi } from '../api/productApi'

const { Option } = Select

const columns = [
  { title: '제품코드', dataIndex: 'product_code', width: 120 },
  { title: '제품명', dataIndex: 'product_name', width: 200 },
  { title: '모델명', dataIndex: 'model_name', width: 150 },
  { title: '규격', dataIndex: 'spec', width: 150 },
  { title: '단위', dataIndex: 'unit', width: 70 },
  { title: '단가', dataIndex: 'unit_price', width: 110, align: 'right',
    render: (v) => v ? Number(v).toLocaleString() : '-' },
  { title: '사용여부', dataIndex: 'use_yn', width: 90, align: 'center',
    render: (v) => <Tag color={v === 'Y' ? 'green' : 'red'}>{v === 'Y' ? '사용' : '미사용'}</Tag> },
]

function ProductRegisterPage() {
  const modal = useModal()
  const [form] = Form.useForm()
  const { data, loading, pagination, fetchData, handleTableChange, handleSearch, handleReset } =
    useTableData((params) => productRegisterApi.getList(params))

  useEffect(() => { fetchData() }, [])

  useEffect(() => {
    if (modal.visible && modal.isEdit) form.setFieldsValue(modal.selectedData)
    else { form.resetFields(); form.setFieldsValue({ use_yn: 'Y' }) }
  }, [modal.visible])

  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      if (modal.isEdit) { await productRegisterApi.update(modal.selectedData.id, values); message.success('수정되었습니다.') }
      else { await productRegisterApi.create(values); message.success('등록되었습니다.') }
      modal.close(); fetchData()
    } catch (error) {
      if (error?.errorFields) return; message.error(error.message)
    }
  }

  const handleDelete = async (record) => {
    try { await productRegisterApi.delete(record.id); message.success('삭제되었습니다.'); fetchData() }
    catch (error) { message.error(error.message) }
  }

  return (
    <div className="page-container">
      <PageHeader title="제품등록" description="출하 대상 완제품 기준 정보를 등록하고 관리합니다." />
      <SearchForm onSearch={handleSearch} onReset={handleReset}>
        <Form.Item name="product_code" label="제품코드"><Input placeholder="제품코드" /></Form.Item>
        <Form.Item name="product_name" label="제품명"><Input placeholder="제품명" /></Form.Item>
      </SearchForm>
      <DataTable columns={columns} dataSource={data} loading={loading} pagination={pagination}
        onChange={handleTableChange} onAdd={modal.openCreate} onEdit={modal.openEdit}
        onDelete={handleDelete} rowKey="id" />
      <Modal title={modal.isEdit ? '제품 수정' : '제품 등록'} open={modal.visible}
        onOk={handleSave} onCancel={modal.close} okText="저장" cancelText="취소">
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="product_code" label="제품코드" rules={[{ required: true }]}><Input disabled={modal.isEdit} /></Form.Item>
          <Form.Item name="product_name" label="제품명" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="model_name" label="모델명"><Input /></Form.Item>
          <Form.Item name="spec" label="규격"><Input /></Form.Item>
          <Form.Item name="unit" label="단위"><Input /></Form.Item>
          <Form.Item name="unit_price" label="단가"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="use_yn" label="사용여부">
            <Select><Option value="Y">사용</Option><Option value="N">미사용</Option></Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default ProductRegisterPage
