import { useEffect } from 'react'
import { Form, Input, Select, Tag } from 'antd'
import SearchForm from '@shared/components/SearchForm'
import DataTable from '@shared/components/DataTable'
import PageHeader from '@shared/components/PageHeader'
import useTableData from '@core/hooks/useTableData'
import { stockStatusApi } from '../api/statusApi'
import { formatNumber } from '@core/utils/formatters'

const { Option } = Select

const columns = [
  { title: '품목코드', dataIndex: 'item_code', width: 120 },
  { title: '품목명', dataIndex: 'item_name', width: 200 },
  { title: '품목유형', dataIndex: 'item_type', width: 100 },
  { title: '단위', dataIndex: 'unit', width: 70 },
  { title: '현재고', dataIndex: 'current_stock', width: 110, align: 'right', render: formatNumber },
  { title: '안전재고', dataIndex: 'safety_stock', width: 110, align: 'right', render: formatNumber },
  { title: '입고수량', dataIndex: 'total_receive', width: 110, align: 'right', render: formatNumber },
  { title: '출고수량', dataIndex: 'total_issue', width: 110, align: 'right', render: formatNumber },
  { title: '재고상태', dataIndex: 'stock_status', width: 100, align: 'center',
    render: (v) => <Tag color={v === 'NORMAL' ? 'green' : v === 'LOW' ? 'orange' : 'red'}>
      {v === 'NORMAL' ? '정상' : v === 'LOW' ? '부족' : '위험'}
    </Tag> },
]

function StockStatusPage() {
  const { data, loading, pagination, fetchData, handleTableChange, handleSearch, handleReset } =
    useTableData((params) => stockStatusApi.getList(params))

  useEffect(() => { fetchData() }, [])

  return (
    <div className="page-container">
      <PageHeader title="재고현황" description="전체 품목의 재고 수량 및 상태를 조회합니다." />
      <SearchForm onSearch={handleSearch} onReset={handleReset}>
        <Form.Item name="item_code" label="품목코드"><Input placeholder="품목코드" /></Form.Item>
        <Form.Item name="item_name" label="품목명"><Input placeholder="품목명" /></Form.Item>
        <Form.Item name="item_type" label="품목유형">
          <Select placeholder="전체" allowClear>
            <Option value="RAW">원자재</Option>
            <Option value="SEMI">반제품</Option>
            <Option value="FG">완제품</Option>
          </Select>
        </Form.Item>
      </SearchForm>
      <DataTable columns={columns} dataSource={data} loading={loading} pagination={pagination}
        onChange={handleTableChange} showActions={false} rowKey="item_code" />
    </div>
  )
}

export default StockStatusPage
