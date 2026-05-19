import { useEffect } from 'react'
import { Form, Input, Select, Modal, message, Tag } from 'antd'
import SearchForm from '@shared/components/SearchForm'
import DataTable from '@shared/components/DataTable'
import PageHeader from '@shared/components/PageHeader'
import useTableData from '@core/hooks/useTableData'
import useModal from '@core/hooks/useModal'
import { userApi } from '../api/systemApi'
import { formatDateTime } from '@core/utils/formatters'

const { Option } = Select

const columns = [
  { title: '아이디', dataIndex: 'username', width: 130 },
  { title: '이름', dataIndex: 'name', width: 120 },
  { title: '이메일', dataIndex: 'email', width: 200 },
  { title: '권한', dataIndex: 'role', width: 100,
    render: (v) => <Tag color={v === 'ADMIN' ? 'red' : v === 'MANAGER' ? 'blue' : 'default'}>
      {v === 'ADMIN' ? '관리자' : v === 'MANAGER' ? '매니저' : '일반'}
    </Tag> },
  { title: '사용여부', dataIndex: 'use_yn', width: 90, align: 'center',
    render: (v) => <Tag color={v === 'Y' ? 'green' : 'red'}>{v === 'Y' ? '사용' : '미사용'}</Tag> },
  { title: '최근로그인', dataIndex: 'last_login_at', width: 160, render: formatDateTime },
  { title: '등록일', dataIndex: 'created_at', width: 160, render: formatDateTime },
]

function UserPage() {
  const modal = useModal()
  const [form] = Form.useForm()
  const { data, loading, pagination, fetchData, handleTableChange, handleSearch, handleReset } =
    useTableData((params) => userApi.getList(params))

  useEffect(() => { fetchData() }, [])

  useEffect(() => {
    if (modal.visible && modal.isEdit) form.setFieldsValue(modal.selectedData)
    else { form.resetFields(); form.setFieldsValue({ use_yn: 'Y', role: 'USER' }) }
  }, [modal.visible])

  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      if (modal.isEdit) { await userApi.update(modal.selectedData.id, values); message.success('수정되었습니다.') }
      else { await userApi.create(values); message.success('등록되었습니다.') }
      modal.close(); fetchData()
    } catch (error) {
      if (error?.errorFields) return; message.error(error.message)
    }
  }

  const handleDelete = async (record) => {
    try { await userApi.delete(record.id); message.success('삭제되었습니다.'); fetchData() }
    catch (error) { message.error(error.message) }
  }

  return (
    <div className="page-container">
      <PageHeader title="사용자관리" description="시스템 사용자 계정을 등록하고 권한을 관리합니다." />
      <SearchForm onSearch={handleSearch} onReset={handleReset}>
        <Form.Item name="username" label="아이디"><Input placeholder="아이디" /></Form.Item>
        <Form.Item name="name" label="이름"><Input placeholder="이름" /></Form.Item>
        <Form.Item name="role" label="권한">
          <Select placeholder="전체" allowClear>
            <Option value="ADMIN">관리자</Option>
            <Option value="MANAGER">매니저</Option>
            <Option value="USER">일반</Option>
          </Select>
        </Form.Item>
      </SearchForm>
      <DataTable columns={columns} dataSource={data} loading={loading} pagination={pagination}
        onChange={handleTableChange} onAdd={modal.openCreate} onEdit={modal.openEdit}
        onDelete={handleDelete} rowKey="id" />
      <Modal title={modal.isEdit ? '사용자 수정' : '사용자 등록'} open={modal.visible}
        onOk={handleSave} onCancel={modal.close} okText="저장" cancelText="취소">
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="username" label="아이디" rules={[{ required: true }]}><Input disabled={modal.isEdit} /></Form.Item>
          {!modal.isEdit && (
            <Form.Item name="password" label="비밀번호" rules={[{ required: true }]}><Input.Password /></Form.Item>
          )}
          <Form.Item name="name" label="이름" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="email" label="이메일" rules={[{ type: 'email' }]}><Input /></Form.Item>
          <Form.Item name="role" label="권한" rules={[{ required: true }]}>
            <Select>
              <Option value="ADMIN">관리자</Option>
              <Option value="MANAGER">매니저</Option>
              <Option value="USER">일반</Option>
            </Select>
          </Form.Item>
          <Form.Item name="use_yn" label="사용여부">
            <Select><Option value="Y">사용</Option><Option value="N">미사용</Option></Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default UserPage
