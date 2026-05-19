import { Row, Col, Card, Statistic, Typography } from 'antd'
import {
  ToolOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  InboxOutlined,
} from '@ant-design/icons'

const { Title } = Typography

function DashboardPage() {
  return (
    <div className="page-container">
      <Title level={4} style={{ marginBottom: 20 }}>대시보드</Title>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} style={{ borderLeft: '4px solid #1890ff' }}>
            <Statistic
              title="금일 작업지시"
              value={24}
              suffix="건"
              prefix={<ToolOutlined style={{ color: '#1890ff' }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} style={{ borderLeft: '4px solid #52c41a' }}>
            <Statistic
              title="생산완료"
              value={18}
              suffix="건"
              prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} style={{ borderLeft: '4px solid #ff4d4f' }}>
            <Statistic
              title="불량 발생"
              value={3}
              suffix="건"
              prefix={<ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} style={{ borderLeft: '4px solid #faad14' }}>
            <Statistic
              title="자재 입고"
              value={7}
              suffix="건"
              prefix={<InboxOutlined style={{ color: '#faad14' }} />}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={12}>
          <Card title="생산 진행 현황" bordered={false}>
            <div style={{ color: '#8c8c8c', textAlign: 'center', padding: '40px 0' }}>
              차트 영역 (Chart.js 또는 Recharts 연동)
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="품질 현황" bordered={false}>
            <div style={{ color: '#8c8c8c', textAlign: 'center', padding: '40px 0' }}>
              차트 영역 (Chart.js 또는 Recharts 연동)
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default DashboardPage
