import { Typography, Divider } from 'antd'

const { Title } = Typography

/**
 * 공통 페이지 헤더 컴포넌트
 *
 * @param {string} title - 페이지 제목
 * @param {string} description - 페이지 설명
 * @param {ReactNode} extra - 우측 추가 버튼
 */
function PageHeader({ title, description, extra }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <Title level={4} style={{ margin: 0 }}>
            {title}
          </Title>
          {description && (
            <span style={{ color: '#8c8c8c', fontSize: 13 }}>{description}</span>
          )}
        </div>
        {extra && <div>{extra}</div>}
      </div>
      <Divider style={{ marginTop: 12, marginBottom: 0 }} />
    </div>
  )
}

export default PageHeader
