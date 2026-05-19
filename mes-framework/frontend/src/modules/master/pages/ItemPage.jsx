import { useEffect, useState } from 'react'
import { Form, Input, Select, Modal, message, Tag } from 'antd'
import SearchForm from '@shared/components/SearchForm'
import DataTable from '@shared/components/DataTable'
import PageHeader from '@shared/components/PageHeader'
import useTableData from '@core/hooks/useTableData'
import useModal from '@core/hooks/useModal'
import { itemApi } from '../api/masterApi'

const { Option } = Select

const columns = [
  { title: '품목코드', dataIndex: 'item_code', width: 120 },
  { title: '품목명', dataIndex: 'item_name', width: 200 },
  { title: '품목유형', dataIndex: 'item_type', width: 100,
    render: (v) => ({ RAW: '원자재', SEMI: '반제품', FG: '완제품' }[v] || v) },
  { title: '규격', dataIndex: 'spec', width: 150 },
  { title: '단위', dataIndex: 'unit', width: 80 },
  { title: '안전재고', dataIndex: 'safety_stock', width: 100, align: 'right' },
  { title: '사용여부', dataIndex: 'use_yn', width: 90, align: 'center',
    render: (v) => <Tag color={v === 'Y' ? 'green' : 'red'}>{v === 'Y' ? '사용' : '미사용'}</Tag> },
  { title: '등록일', dataIndex: 'created_at', width: 120 },
]

function ItemPage() {
  const modal = useModal()
  const [form] = Form.useForm()
  const { data, loading, pagination, fetchData, handleTableChange, handleSearch, handleReset } =
    useTableData((params) => itemApi.getList(params))

  useEffect(() => {
    fetchData()
  }, [])

  useEffect(() => {
    if (modal.visible && modal.isEdit && modal.selectedData) {
      form.setFieldsValue(modal.selectedData)
    } else {
      form.resetFields()
      form.setFieldsValue({ use_yn: 'Y' })
    }
  }, [modal.visible])

  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      if (modal.isEdit) {
        await itemApi.update(modal.selectedData.id, values)
        message.success('수정되었습니다.')
      } else {
        await itemApi.create(values)
        message.success('등록되었습니다.')
      }
      modal.close()
      fetchData()
    } catch (error) {
      if (error?.errorFields) return
      message.error(error.message)
    }
  }

  const handleDelete = async (record) => {
    try {
      await itemApi.delete(record.id)
      message.success('삭제되었습니다.')
      fetchData()
    } catch (error) {
      message.error(error.message)
    }
  }

  return (
    <div className="page-container">
      <PageHeader title="품목등록" description="원자재, 반제품, 완제품 품목 기준 정보를 관리합니다." />

      <SearchForm onSearch={handleSearch} onReset={handleReset}>
        <Form.Item name="item_code" label="품목코드">
          <Input placeholder="품목코드" />
        </Form.Item>
        <Form.Item name="item_name" label="품목명">
          <Input placeholder="품목명" />
        </Form.Item>
        <Form.Item name="item_type" label="품목유형">
          <Select placeholder="전체" allowClear>
            <Option value="RAW">원자재</Option>
            <Option value="SEMI">반제품</Option>
            <Option value="FG">완제품</Option>
          </Select>
        </Form.Item>
      </SearchForm>

      <DataTable
        columns={columns}
        dataSource={data}
        loading={loading}
        pagination={pagination}
        onChange={handleTableChange}
        onAdd={modal.openCreate}
        onEdit={modal.openEdit}
        onDelete={handleDelete}
        rowKey="id"
      />

      <Modal
        title={modal.isEdit ? '품목 수정' : '품목 등록'}
        open={modal.visible}
        onOk={handleSave}
        onCancel={modal.close}
        okText="저장"
        cancelText="취소"
        width={600}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="item_code" label="품목코드" rules={[{ required: true }]}>
            <Input disabled={modal.isEdit} />
          </Form.Item>
          <Form.Item name="item_name" label="품목명" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="item_type" label="품목유형" rules={[{ required: true }]}>
            <Select>
              <Option value="RAW">원자재</Option>
              <Option value="SEMI">반제품</Option>
              <Option value="FG">완제품</Option>
            </Select>
          </Form.Item>
          <Form.Item name="spec" label="규격">
            <Input />
          </Form.Item>
          <Form.Item name="unit" label="단위" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="safety_stock" label="안전재고">
            <Input type="number" />
          </Form.Item>
          <Form.Item name="use_yn" label="사용여부" rules={[{ required: true }]}>
            <Select>
              <Option value="Y">사용</Option>
              <Option value="N">미사용</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default ItemPage
