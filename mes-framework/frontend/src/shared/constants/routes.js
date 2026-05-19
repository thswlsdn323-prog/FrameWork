import DashboardPage from '@modules/dashboard/pages/DashboardPage'
// 기준정보
import ItemPage from '@modules/master/pages/ItemPage'
import ProcessPage from '@modules/master/pages/ProcessPage'
// 자재관리
import MaterialReceivePage from '@modules/material/pages/MaterialReceivePage'
import MaterialStockPage from '@modules/material/pages/MaterialStockPage'
// 생산관리
import ProductionOrderPage from '@modules/production/pages/ProductionOrderPage'
import ProductionResultPage from '@modules/production/pages/ProductionResultPage'
// 제품관리
import ProductRegisterPage from '@modules/product/pages/ProductRegisterPage'
import ShipmentPage from '@modules/product/pages/ShipmentPage'
// 품질관리
import InspectionPage from '@modules/quality/pages/InspectionPage'
import DefectPage from '@modules/quality/pages/DefectPage'
// 현황조회
import ProductionStatusPage from '@modules/status/pages/ProductionStatusPage'
import StockStatusPage from '@modules/status/pages/StockStatusPage'
// 시스템관리
import UserPage from '@modules/system/pages/UserPage'
import MenuAuthPage from '@modules/system/pages/MenuAuthPage'

export const appRoutes = [
  { path: '/dashboard', component: DashboardPage },
  // 기준정보
  { path: '/master/item', component: ItemPage },
  { path: '/master/process', component: ProcessPage },
  // 자재관리
  { path: '/material/receive', component: MaterialReceivePage },
  { path: '/material/stock', component: MaterialStockPage },
  // 생산관리
  { path: '/production/order', component: ProductionOrderPage },
  { path: '/production/result', component: ProductionResultPage },
  // 제품관리
  { path: '/product/register', component: ProductRegisterPage },
  { path: '/product/shipment', component: ShipmentPage },
  // 품질관리
  { path: '/quality/inspection', component: InspectionPage },
  { path: '/quality/defect', component: DefectPage },
  // 현황조회
  { path: '/status/production', component: ProductionStatusPage },
  { path: '/status/stock', component: StockStatusPage },
  // 시스템관리
  { path: '/system/user', component: UserPage },
  { path: '/system/menu-auth', component: MenuAuthPage },
]
