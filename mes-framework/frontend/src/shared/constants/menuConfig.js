import {
  DatabaseOutlined,
  InboxOutlined,
  ToolOutlined,
  AppstoreOutlined,
  CheckCircleOutlined,
  BarChartOutlined,
  SettingOutlined,
  DashboardOutlined,
} from '@ant-design/icons'

/**
 * MES 메뉴 구성
 * key: 라우트 경로
 * label: 메뉴 표시 이름
 * icon: Ant Design 아이콘
 * children: 하위 메뉴
 */
export const menuConfig = [
  {
    key: '/dashboard',
    label: '대시보드',
    icon: DashboardOutlined,
  },
  {
    key: '/master',
    label: '기준정보',
    icon: DatabaseOutlined,
    children: [
      { key: '/master/item', label: '품목등록' },
      { key: '/master/process', label: '공정등록' },
    ],
  },
  {
    key: '/material',
    label: '자재관리',
    icon: InboxOutlined,
    children: [
      { key: '/material/receive', label: '자재입고' },
      { key: '/material/stock', label: '재고현황' },
    ],
  },
  {
    key: '/production',
    label: '생산관리',
    icon: ToolOutlined,
    children: [
      { key: '/production/order', label: '작업지시' },
      { key: '/production/result', label: '생산실적' },
    ],
  },
  {
    key: '/product',
    label: '제품관리',
    icon: AppstoreOutlined,
    children: [
      { key: '/product/register', label: '제품등록' },
      { key: '/product/shipment', label: '출하관리' },
    ],
  },
  {
    key: '/quality',
    label: '품질관리',
    icon: CheckCircleOutlined,
    children: [
      { key: '/quality/inspection', label: '검사등록' },
      { key: '/quality/defect', label: '불량관리' },
    ],
  },
  {
    key: '/status',
    label: '현황조회',
    icon: BarChartOutlined,
    children: [
      { key: '/status/production', label: '생산현황' },
      { key: '/status/stock', label: '재고현황' },
    ],
  },
  {
    key: '/system',
    label: '시스템관리',
    icon: SettingOutlined,
    children: [
      { key: '/system/user', label: '사용자관리' },
      { key: '/system/menu-auth', label: '메뉴권한관리' },
    ],
  },
]
