import { useEffect } from 'react'
import { Form, DatePicker, Select, Tag, Progress } from 'antd'
import SearchForm from '@shared/components/SearchForm'
import DataTable from '@shared/components/DataTable'
import PageHeader from '@shared/components/PageHeader'
import useTableData from '@core/hooks/useTableData'
import { productionStatusApi } from '../api/statusApi'
import { formatDate, formatNumber, getStatusColor } from '@core/utils/formatters'

const { Option } = Select
const STATUS_MAP = { PENDING: '대기', IN_PROGRESS: '진행중', COMPLETED: '완료' }

const columns = [
  { title: '작업지시번호', dataIndex: 'order_no', width: 140 },
  { title: '지시일자', dataIndex: 'order_date', width: 110, render: formatDate },
  { title: '품목명', dataIndex: 'item_name', width: 180 },
  { title: '공정명', dataIndex: 'process_name', width: 120 },
  { title: '지시수량', dataIndex: 'order_qty', width: 100, align: 'right', render: formatNumber },
  { title: '완료수량', dataIndex: 'complete_qty', width: 100, align: 'right', render: formatNumber },
  { title: '진행률', dataIndex: 'progress_rate', width: 150,
    render: (v) => <Progress percent={Math.round(v || 0)} size="small" /> },
  { title: '상태', dataIndex: 'status', width: 90, align: 'center',
    render: (v) => <Tag color={getStatusColor(v)}>{STATUS_MAP[v] || v}</Tag> },
]

function ProductionStatusPage() {
  const { data, loading, pagination, fetchData, handleTableChange, handleSearch, handleReset } =
    useTableData((params) => productionStatusApi.getList(params))

  useEffect(() => { fetchData() }, [])

  return (
    <div className="page-container">
      <PageHeader title="생산현황" description="작업지시 대비 생산 진행 현황을 조회합니다." />
      <SearchForm onSearch={handleSearch} onReset={handleReset}>
        <Form.Item name="order_date" label="지시일자"><DatePicker style={{ width: '100%' }} /></Form.Item>
        <Form.Item name="status" label="상태">
          <Select placeholder="전체" allowClear>
            {Object.entries(STATUS_MAP).map(([k, v]) => <Option key={k} value={k}>{v}</Option>)}
          </Select>
        </Form.Item>
      </SearchForm>
      <DataTable columns={columns} dataSource={data} loading={loading} pagination={pagination}
        onChange={handleTableChange} showActions={false} rowKey="order_no" />
    </div>
  )
}

export default ProductionStatusPage
