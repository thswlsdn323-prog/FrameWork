import { Form, Button, Row, Col, Space } from 'antd'
import { SearchOutlined, ReloadOutlined } from '@ant-design/icons'

/**
 * 공통 검색 폼 컴포넌트
 * children으로 검색 필드를 전달하여 사용
 *
 * @param {Function} onSearch - 검색 실행 콜백
 * @param {Function} onReset - 초기화 콜백
 * @param {ReactNode} children - 검색 필드 컴포넌트
 * @param {number} colSpan - 각 필드 컬럼 span (기본 8)
 */
function SearchForm({ onSearch, onReset, children, colSpan = 8 }) {
  const [form] = Form.useForm()

  const handleSearch = () => {
    const values = form.getFieldsValue()
    onSearch?.(values)
  }

  const handleReset = () => {
    form.resetFields()
    onReset?.()
  }

  return (
    <div className="search-area">
      <Form form={form} layout="inline">
        <Row gutter={[12, 8]} style={{ width: '100%' }}>
          {Array.isArray(children)
            ? children.map((child, idx) => (
                <Col span={colSpan} key={idx}>
                  {child}
                </Col>
              ))
            : <Col span={colSpan}>{children}</Col>}
          <Col style={{ marginLeft: 'auto' }}>
            <Space>
              <Button
                type="primary"
                icon={<SearchOutlined />}
                onClick={handleSearch}
              >
                검색
              </Button>
              <Button icon={<ReloadOutlined />} onClick={handleReset}>
                초기화
              </Button>
            </Space>
          </Col>
        </Row>
      </Form>
    </div>
  )
}

export default SearchForm
