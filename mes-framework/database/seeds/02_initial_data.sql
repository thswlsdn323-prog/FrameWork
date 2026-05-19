-- =====================================================================
-- MES 초기 데이터 (시드 데이터)
-- =====================================================================

-- 관리자 계정 생성 (비밀번호: admin1234)
-- bcrypt hash for 'admin1234'
INSERT INTO sys_users (username, password_hash, name, email, role, use_yn, created_by, updated_by)
VALUES (
  'admin',
  '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQyCMRL/5QLhVaHEsYDAGnz.i',
  '시스템관리자',
  'admin@mes.com',
  'ADMIN',
  'Y',
  'system',
  'system'
) ON CONFLICT (username) DO NOTHING;

-- 메뉴 권한 초기값
INSERT INTO sys_menu_auth (role, menu_keys, updated_by)
VALUES
  ('ADMIN', '["/dashboard","/master","/master/item","/master/process","/material","/material/receive","/material/stock","/production","/production/order","/production/result","/product","/product/register","/product/shipment","/quality","/quality/inspection","/quality/defect","/status","/status/production","/status/stock","/system","/system/user","/system/menu-auth"]', 'system'),
  ('MANAGER', '["/dashboard","/master","/master/item","/master/process","/material","/material/receive","/material/stock","/production","/production/order","/production/result","/product","/product/register","/product/shipment","/quality","/quality/inspection","/quality/defect","/status","/status/production","/status/stock"]', 'system'),
  ('USER', '["/dashboard","/production","/production/order","/production/result","/quality","/quality/inspection","/status","/status/production","/status/stock"]', 'system')
ON CONFLICT (role) DO NOTHING;

-- 기준정보: 품목 샘플 데이터
INSERT INTO mas_items (item_code, item_name, item_type, spec, unit, safety_stock, use_yn, created_by, updated_by) VALUES
  ('ITEM-001', '알루미늄 판재 A', 'RAW', 'T3.0 x 1000 x 2000', 'EA', 50, 'Y', 'admin', 'admin'),
  ('ITEM-002', '스테인레스 파이프 B', 'RAW', 'φ50 x t2.0', 'M', 100, 'Y', 'admin', 'admin'),
  ('ITEM-003', '볼트 M8x20', 'RAW', 'M8 x 20mm SUS304', 'EA', 500, 'Y', 'admin', 'admin'),
  ('ITEM-010', '케이스 반제품 A', 'SEMI', '200x150x50 AL', 'EA', 20, 'Y', 'admin', 'admin'),
  ('ITEM-011', '조립품 B-01', 'SEMI', 'SUB-ASSY TYPE-B', 'EA', 10, 'Y', 'admin', 'admin'),
  ('ITEM-100', '완제품 MES-V1', 'FG', 'MODEL-A TYPE-1', 'EA', 5, 'Y', 'admin', 'admin'),
  ('ITEM-101', '완제품 MES-V2', 'FG', 'MODEL-B TYPE-2', 'EA', 5, 'Y', 'admin', 'admin')
ON CONFLICT (item_code) DO NOTHING;

-- 기준정보: 공정 샘플 데이터
INSERT INTO mas_processes (process_code, process_name, process_type, seq, std_time, dept_name, use_yn, created_by, updated_by) VALUES
  ('PROC-001', '원자재 검수', '입고검사', 1, 30, '품질팀', 'Y', 'admin', 'admin'),
  ('PROC-002', '절단 가공', '기계가공', 2, 60, '생산1팀', 'Y', 'admin', 'admin'),
  ('PROC-003', '프레스 성형', '기계가공', 3, 45, '생산1팀', 'Y', 'admin', 'admin'),
  ('PROC-004', '용접 조립', '조립', 4, 90, '생산2팀', 'Y', 'admin', 'admin'),
  ('PROC-005', '표면처리', '후처리', 5, 120, '표면처리팀', 'Y', 'admin', 'admin'),
  ('PROC-006', '완제품 검사', '출하검사', 6, 30, '품질팀', 'Y', 'admin', 'admin'),
  ('PROC-007', '포장 출하', '출하', 7, 20, '물류팀', 'Y', 'admin', 'admin')
ON CONFLICT (process_code) DO NOTHING;

-- 재고 초기 데이터
INSERT INTO mat_stocks (item_code, item_name, unit, current_stock, safety_stock, stock_status) VALUES
  ('ITEM-001', '알루미늄 판재 A', 'EA', 150, 50, 'NORMAL'),
  ('ITEM-002', '스테인레스 파이프 B', 'M', 80, 100, 'LOW'),
  ('ITEM-003', '볼트 M8x20', 'EA', 1200, 500, 'NORMAL'),
  ('ITEM-010', '케이스 반제품 A', 'EA', 25, 20, 'NORMAL'),
  ('ITEM-011', '조립품 B-01', 'EA', 8, 10, 'LOW'),
  ('ITEM-100', '완제품 MES-V1', 'EA', 12, 5, 'NORMAL'),
  ('ITEM-101', '완제품 MES-V2', 'EA', 3, 5, 'LOW')
ON CONFLICT (item_code) DO NOTHING;

-- 제품 샘플 데이터
INSERT INTO prd_products (product_code, product_name, model_name, spec, unit, unit_price, use_yn, created_by, updated_by) VALUES
  ('PROD-001', 'MES 컨트롤러 V1', 'MODEL-A', '200x150x50, 220V', 'EA', 150000, 'Y', 'admin', 'admin'),
  ('PROD-002', 'MES 컨트롤러 V2', 'MODEL-B', '250x200x60, 220V', 'EA', 250000, 'Y', 'admin', 'admin')
ON CONFLICT (product_code) DO NOTHING;

COMMIT;
