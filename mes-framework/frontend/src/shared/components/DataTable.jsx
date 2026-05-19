import { Table, Button, Space, Popconfirm, Tooltip } from 'antd'
import { EditOutlined, DeleteOutlined, PlusOutlined, ExportOutlined } from '@ant-design/icons'

/**
 * 공통 데이터 테이블 컴포넌트
 *
 * @param {Array} columns - 컬럼 정의
 * @param {Array} dataSource - 데이터
 * @param {boolean} loading - 로딩 상태
 * @param {Object} pagination - 페이지네이션 설정
 * @param {Function} onChange - 테이블 변경 이벤트
 * @param {Function} onAdd - 추가 버튼 콜백
 * @param {Function} onEdit - 수정 버튼 콜백
 * @param {Function} onDelete - 삭제 버튼 콜백
 * @param {Function} onExport - 엑셀 내보내기 콜백
 * @param {boolean} showActions - 액션 버튼 표시 여부
 * @param {string} rowKey - 행 키 필드
 * @param {ReactNode} extraButtons - 추가 버튼
 */
function DataTable({
  columns = [],
  dataSource = [],
  loading = false,
  pagination,
  onChange,
  onAdd,
  onEdit,
  onDelete,
  onExport,
  showActions = true,
  rowKey = 'id',
  extraButtons,
  ...tableProps
}) {
  // 액션 컬럼 자동 추가
  const allColumns = showActions && (onEdit || onDelete)
    ? [
        ...columns,
        {
          title: '관리',
          key: 'action',
          width: 100,
          align: 'center',
          fixed: 'right',
          render: (_, record) => (
            <Space size="small">
              {onEdit && (
                <Tooltip title="수정">
                  <Button
                    type="text"
                    size="small"
                    icon={<EditOutlined />}
                    onClick={() => onEdit(record)}
                  />
                </Tooltip>
              )}
              {onDelete && (
                <Popconfirm
                  title="삭제 확인"
                  description="정말 삭제하시겠습니까?"
                  onConfirm={() => onDelete(record)}
                  okText="삭제"
                  cancelText="취소"
                  okButtonProps={{ danger: true }}
                >
                  <Tooltip title="삭제">
                    <Button type="text" size="small" danger icon={<DeleteOutlined />} />
                  </Tooltip>
                </Popconfirm>
              )}
            </Space>
          ),
        },
      ]
    : columns

  return (
    <div>
      {/* 테이블 상단 툴바 */}
      <div className="table-toolbar">
        <Space>
          {onAdd && (
            <Button type="primary" icon={<PlusOutlined />} onClick={onAdd}>
              신규등록
            </Button>
          )}
          {extraButtons}
        </Space>
        {onExport && (
          <Button icon={<ExportOutlined />} onClick={onExport}>
            엑셀 다운로드
          </Button>
        )}
      </div>

      <Table
        columns={allColumns}
        dataSource={dataSource}
        loading={loading}
        pagination={pagination}
        onChange={onChange}
        rowKey={rowKey}
        size="small"
        bordered
        scroll={{ x: 'max-content' }}
        {...tableProps}
      />
    </div>
  )
}

export default DataTable
