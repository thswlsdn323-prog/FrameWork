import { useEffect, useState } from 'react'
import { Row, Col, Card, Tree, Checkbox, Button, Select, message } from 'antd'
import PageHeader from '@shared/components/PageHeader'
import { menuAuthApi } from '../api/systemApi'
import { menuConfig } from '@shared/constants/menuConfig'

const { Option } = Select

// 메뉴 트리 데이터 생성
const buildTreeData = (config) =>
  config.map(({ key, label, children }) => ({
    title: label,
    key,
    children: children?.map(({ key: cKey, label: cLabel }) => ({ title: cLabel, key: cKey })),
  }))

const ROLES = [
  { value: 'ADMIN', label: '관리자' },
  { value: 'MANAGER', label: '매니저' },
  { value: 'USER', label: '일반' },
]

function MenuAuthPage() {
  const [selectedRole, setSelectedRole] = useState('USER')
  const [checkedKeys, setCheckedKeys] = useState([])
  const [loading, setLoading] = useState(false)
  const treeData = buildTreeData(menuConfig)

  const fetchAuth = async (role) => {
    setLoading(true)
    try {
      const res = await menuAuthApi.customGet(`/by-role/${role}`)
      setCheckedKeys(res.data?.menu_keys || [])
    } catch {
      setCheckedKeys([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchAuth(selectedRole) }, [selectedRole])

  const handleSave = async () => {
    try {
      await menuAuthApi.customPost('/save', { role: selectedRole, menu_keys: checkedKeys })
      message.success('권한이 저장되었습니다.')
    } catch (error) {
      message.error(error.message)
    }
  }

  return (
    <div className="page-container">
      <PageHeader title="메뉴권한관리" description="역할별 메뉴 접근 권한을 설정합니다." />
      <Row gutter={16}>
        <Col span={8}>
          <Card title="권한 선택" size="small">
            <Select value={selectedRole} onChange={setSelectedRole} style={{ width: '100%' }}>
              {ROLES.map((r) => <Option key={r.value} value={r.value}>{r.label}</Option>)}
            </Select>
          </Card>
        </Col>
        <Col span={16}>
          <Card
            title={`메뉴 권한 설정 - ${ROLES.find(r => r.value === selectedRole)?.label}`}
            size="small"
            extra={<Button type="primary" onClick={handleSave} loading={loading}>저장</Button>}
          >
            <Tree
              checkable
              treeData={treeData}
              checkedKeys={checkedKeys}
              onCheck={setCheckedKeys}
              defaultExpandAll
            />
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default MenuAuthPage
