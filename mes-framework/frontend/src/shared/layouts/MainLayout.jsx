import { useState } from 'react'
import { Layout, Menu, Avatar, Dropdown, theme, Breadcrumb } from 'antd'
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  LogoutOutlined,
  BellOutlined,
} from '@ant-design/icons'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@core/store/authStore'
import { menuConfig } from '@shared/constants/menuConfig'

const { Header, Sider, Content } = Layout

// Ant Design 메뉴 아이템 형식으로 변환
const buildMenuItems = (config) =>
  config.map(({ key, label, icon: Icon, children }) => ({
    key,
    icon: Icon ? <Icon /> : null,
    label,
    children: children?.map(({ key: cKey, label: cLabel }) => ({
      key: cKey,
      label: cLabel,
    })),
  }))

// 현재 경로에 대한 breadcrumb 생성
const getBreadcrumb = (pathname, config) => {
  const result = []
  for (const item of config) {
    if (item.key === pathname) {
      result.push(item.label)
      break
    }
    if (item.children) {
      const child = item.children.find((c) => c.key === pathname)
      if (child) {
        result.push(item.label, child.label)
        break
      }
    }
  }
  return result
}

function MainLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuthStore()
  const {
    token: { colorBgContainer },
  } = theme.useToken()

  const menuItems = buildMenuItems(menuConfig)
  const breadcrumbs = getBreadcrumb(location.pathname, menuConfig)

  // 열려있는 서브메뉴 계산
  const openKeys = menuConfig
    .filter((item) => item.children?.some((c) => c.key === location.pathname))
    .map((item) => item.key)

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '내 정보',
    },
    { type: 'divider' },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '로그아웃',
      danger: true,
    },
  ]

  const handleUserMenu = ({ key }) => {
    if (key === 'logout') {
      logout()
      navigate('/login')
    }
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        style={{
          overflow: 'auto',
          height: '100vh',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          background: '#001529',
        }}
        width={220}
      >
        {/* 로고 영역 */}
        <div
          style={{
            height: 56,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderBottom: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          {collapsed ? (
            <span style={{ color: '#fff', fontSize: 20, fontWeight: 'bold' }}>M</span>
          ) : (
            <span style={{ color: '#fff', fontSize: 16, fontWeight: 'bold' }}>MES System</span>
          )}
        </div>

        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          defaultOpenKeys={openKeys}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          style={{ borderRight: 0 }}
        />
      </Sider>

      <Layout style={{ marginLeft: collapsed ? 80 : 220, transition: 'margin-left 0.2s' }}>
        {/* 헤더 */}
        <Header
          style={{
            padding: '0 16px',
            background: colorBgContainer,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'sticky',
            top: 0,
            zIndex: 100,
            boxShadow: '0 1px 4px rgba(0,21,41,0.08)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {collapsed ? (
              <MenuUnfoldOutlined
                onClick={() => setCollapsed(false)}
                style={{ fontSize: 18, cursor: 'pointer' }}
              />
            ) : (
              <MenuFoldOutlined
                onClick={() => setCollapsed(true)}
                style={{ fontSize: 18, cursor: 'pointer' }}
              />
            )}
            <Breadcrumb
              items={breadcrumbs.map((b) => ({ title: b }))}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <BellOutlined style={{ fontSize: 18, cursor: 'pointer' }} />
            <Dropdown menu={{ items: userMenuItems, onClick: handleUserMenu }} placement="bottomRight">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <Avatar size="small" icon={<UserOutlined />} style={{ background: '#1890ff' }} />
                <span>{user?.username || '사용자'}</span>
              </div>
            </Dropdown>
          </div>
        </Header>

        {/* 콘텐츠 */}
        <Content style={{ margin: 16, overflow: 'initial' }}>
          {children}
        </Content>
      </Layout>
    </Layout>
  )
}

export default MainLayout
