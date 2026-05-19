-- =====================================================================
-- MES 데이터베이스 테이블 생성 스크립트
-- DB: PostgreSQL
-- 테이블 접두사 규칙:
--   sys_ : 시스템관리
--   mas_ : 기준정보 (Master)
--   mat_ : 자재관리 (Material)
--   pro_ : 생산관리 (Production)
--   prd_ : 제품관리 (Product)
--   qlt_ : 품질관리 (Quality)
-- =====================================================================

-- 공통 컬럼 함수: updated_at 자동 업데이트 트리거
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- =====================================================================
-- [시스템관리] sys_users - 사용자
-- =====================================================================
CREATE TABLE IF NOT EXISTS sys_users (
  id              SERIAL PRIMARY KEY,
  username        VARCHAR(50)  NOT NULL UNIQUE,
  password_hash   VARCHAR(255) NOT NULL,
  name            VARCHAR(100) NOT NULL,
  email           VARCHAR(200),
  role            VARCHAR(20)  NOT NULL DEFAULT 'USER',  -- ADMIN / MANAGER / USER
  use_yn          CHAR(1)      NOT NULL DEFAULT 'Y',
  last_login_at   TIMESTAMP,
  created_at      TIMESTAMP    NOT NULL DEFAULT NOW(),
  created_by      VARCHAR(50),
  updated_at      TIMESTAMP    NOT NULL DEFAULT NOW(),
  updated_by      VARCHAR(50)
);

CREATE TRIGGER trg_sys_users_updated
  BEFORE UPDATE ON sys_users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- =====================================================================
-- [시스템관리] sys_menu_auth - 메뉴 권한
-- =====================================================================
CREATE TABLE IF NOT EXISTS sys_menu_auth (
  id          SERIAL PRIMARY KEY,
  role        VARCHAR(20)  NOT NULL UNIQUE,
  menu_keys   JSONB        NOT NULL DEFAULT '[]',
  updated_at  TIMESTAMP    NOT NULL DEFAULT NOW(),
  updated_by  VARCHAR(50)
);

-- =====================================================================
-- [기준정보] mas_items - 품목
-- =====================================================================
CREATE TABLE IF NOT EXISTS mas_items (
  id            SERIAL PRIMARY KEY,
  item_code     VARCHAR(50)  NOT NULL UNIQUE,
  item_name     VARCHAR(200) NOT NULL,
  item_type     VARCHAR(20)  NOT NULL,  -- RAW / SEMI / FG
  spec          VARCHAR(200),
  unit          VARCHAR(20)  NOT NULL DEFAULT 'EA',
  safety_stock  NUMERIC(15,3) DEFAULT 0,
  use_yn        CHAR(1)      NOT NULL DEFAULT 'Y',
  remark        TEXT,
  created_at    TIMESTAMP    NOT NULL DEFAULT NOW(),
  created_by    VARCHAR(50),
  updated_at    TIMESTAMP    NOT NULL DEFAULT NOW(),
  updated_by    VARCHAR(50)
);

CREATE TRIGGER trg_mas_items_updated
  BEFORE UPDATE ON mas_items
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- =====================================================================
-- [기준정보] mas_processes - 공정
-- =====================================================================
CREATE TABLE IF NOT EXISTS mas_processes (
  id             SERIAL PRIMARY KEY,
  process_code   VARCHAR(50)  NOT NULL UNIQUE,
  process_name   VARCHAR(200) NOT NULL,
  process_type   VARCHAR(50),
  seq            INTEGER      NOT NULL DEFAULT 1,
  std_time       NUMERIC(10,2),  -- 표준시간 (분)
  dept_name      VARCHAR(100),
  use_yn         CHAR(1)      NOT NULL DEFAULT 'Y',
  remark         TEXT,
  created_at     TIMESTAMP    NOT NULL DEFAULT NOW(),
  created_by     VARCHAR(50),
  updated_at     TIMESTAMP    NOT NULL DEFAULT NOW(),
  updated_by     VARCHAR(50)
);

CREATE TRIGGER trg_mas_processes_updated
  BEFORE UPDATE ON mas_processes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- =====================================================================
-- [자재관리] mat_receives - 자재입고
-- =====================================================================
CREATE TABLE IF NOT EXISTS mat_receives (
  id              SERIAL PRIMARY KEY,
  receive_no      VARCHAR(50)  NOT NULL UNIQUE,
  receive_date    DATE         NOT NULL,
  item_code       VARCHAR(50)  NOT NULL REFERENCES mas_items(item_code),
  item_name       VARCHAR(200),
  receive_qty     NUMERIC(15,3) NOT NULL,
  unit            VARCHAR(20),
  supplier_name   VARCHAR(200),
  status          VARCHAR(20)  NOT NULL DEFAULT 'PENDING',  -- PENDING / COMPLETED
  remark          TEXT,
  created_at      TIMESTAMP    NOT NULL DEFAULT NOW(),
  created_by      VARCHAR(50),
  updated_at      TIMESTAMP    NOT NULL DEFAULT NOW(),
  updated_by      VARCHAR(50)
);

CREATE TRIGGER trg_mat_receives_updated
  BEFORE UPDATE ON mat_receives
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- =====================================================================
-- [자재관리] mat_stocks - 재고
-- =====================================================================
CREATE TABLE IF NOT EXISTS mat_stocks (
  id              SERIAL PRIMARY KEY,
  item_code       VARCHAR(50)  NOT NULL UNIQUE REFERENCES mas_items(item_code),
  item_name       VARCHAR(200),
  unit            VARCHAR(20),
  current_stock   NUMERIC(15,3) NOT NULL DEFAULT 0,
  safety_stock    NUMERIC(15,3) NOT NULL DEFAULT 0,
  total_receive   NUMERIC(15,3) NOT NULL DEFAULT 0,
  total_issue     NUMERIC(15,3) NOT NULL DEFAULT 0,
  stock_status    VARCHAR(20)  NOT NULL DEFAULT 'NORMAL',  -- NORMAL / LOW / DANGER
  updated_at      TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- =====================================================================
-- [생산관리] pro_orders - 작업지시
-- =====================================================================
CREATE TABLE IF NOT EXISTS pro_orders (
  id              SERIAL PRIMARY KEY,
  order_no        VARCHAR(50)  NOT NULL UNIQUE,
  order_date      DATE         NOT NULL,
  due_date        DATE,
  item_code       VARCHAR(50)  NOT NULL REFERENCES mas_items(item_code),
  item_name       VARCHAR(200),
  process_code    VARCHAR(50)  REFERENCES mas_processes(process_code),
  process_name    VARCHAR(200),
  order_qty       NUMERIC(15,3) NOT NULL,
  complete_qty    NUMERIC(15,3) NOT NULL DEFAULT 0,
  status          VARCHAR(20)  NOT NULL DEFAULT 'PENDING',  -- PENDING / IN_PROGRESS / COMPLETED / CANCELLED
  remark          TEXT,
  created_at      TIMESTAMP    NOT NULL DEFAULT NOW(),
  created_by      VARCHAR(50),
  updated_at      TIMESTAMP    NOT NULL DEFAULT NOW(),
  updated_by      VARCHAR(50)
);

CREATE TRIGGER trg_pro_orders_updated
  BEFORE UPDATE ON pro_orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- =====================================================================
-- [생산관리] pro_results - 생산실적
-- =====================================================================
CREATE TABLE IF NOT EXISTS pro_results (
  id              SERIAL PRIMARY KEY,
  result_no       VARCHAR(50)  NOT NULL UNIQUE,
  result_date     DATE         NOT NULL,
  order_no        VARCHAR(50)  REFERENCES pro_orders(order_no),
  item_code       VARCHAR(50)  REFERENCES mas_items(item_code),
  item_name       VARCHAR(200),
  process_code    VARCHAR(50),
  process_name    VARCHAR(200),
  produce_qty     NUMERIC(15,3) NOT NULL,
  defect_qty      NUMERIC(15,3) NOT NULL DEFAULT 0,
  good_qty        NUMERIC(15,3) GENERATED ALWAYS AS (produce_qty - defect_qty) STORED,
  worker_name     VARCHAR(100),
  remark          TEXT,
  created_at      TIMESTAMP    NOT NULL DEFAULT NOW(),
  created_by      VARCHAR(50),
  updated_at      TIMESTAMP    NOT NULL DEFAULT NOW(),
  updated_by      VARCHAR(50)
);

CREATE TRIGGER trg_pro_results_updated
  BEFORE UPDATE ON pro_results
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- =====================================================================
-- [제품관리] prd_products - 제품
-- =====================================================================
CREATE TABLE IF NOT EXISTS prd_products (
  id              SERIAL PRIMARY KEY,
  product_code    VARCHAR(50)  NOT NULL UNIQUE,
  product_name    VARCHAR(200) NOT NULL,
  model_name      VARCHAR(200),
  spec            VARCHAR(200),
  unit            VARCHAR(20)  DEFAULT 'EA',
  unit_price      NUMERIC(15,2),
  use_yn          CHAR(1)      NOT NULL DEFAULT 'Y',
  remark          TEXT,
  created_at      TIMESTAMP    NOT NULL DEFAULT NOW(),
  created_by      VARCHAR(50),
  updated_at      TIMESTAMP    NOT NULL DEFAULT NOW(),
  updated_by      VARCHAR(50)
);

CREATE TRIGGER trg_prd_products_updated
  BEFORE UPDATE ON prd_products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- =====================================================================
-- [제품관리] prd_shipments - 출하
-- =====================================================================
CREATE TABLE IF NOT EXISTS prd_shipments (
  id                  SERIAL PRIMARY KEY,
  shipment_no         VARCHAR(50)  NOT NULL UNIQUE,
  shipment_date       DATE         NOT NULL,
  product_code        VARCHAR(50)  REFERENCES prd_products(product_code),
  product_name        VARCHAR(200),
  shipment_qty        NUMERIC(15,3) NOT NULL,
  unit                VARCHAR(20),
  customer_name       VARCHAR(200),
  delivery_location   VARCHAR(300),
  status              VARCHAR(20)  NOT NULL DEFAULT 'PENDING',  -- PENDING / COMPLETED / CANCELLED
  remark              TEXT,
  created_at          TIMESTAMP    NOT NULL DEFAULT NOW(),
  created_by          VARCHAR(50),
  updated_at          TIMESTAMP    NOT NULL DEFAULT NOW(),
  updated_by          VARCHAR(50)
);

CREATE TRIGGER trg_prd_shipments_updated
  BEFORE UPDATE ON prd_shipments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- =====================================================================
-- [품질관리] qlt_inspections - 검사
-- =====================================================================
CREATE TABLE IF NOT EXISTS qlt_inspections (
  id                SERIAL PRIMARY KEY,
  inspect_no        VARCHAR(50)  NOT NULL UNIQUE,
  inspect_date      DATE         NOT NULL,
  item_code         VARCHAR(50)  REFERENCES mas_items(item_code),
  item_name         VARCHAR(200),
  inspect_type      VARCHAR(50),  -- 입고 / 공정 / 출하
  inspect_qty       NUMERIC(15,3) NOT NULL,
  pass_qty          NUMERIC(15,3) DEFAULT 0,
  fail_qty          NUMERIC(15,3) DEFAULT 0,
  result            VARCHAR(20)  NOT NULL DEFAULT 'PENDING',  -- PASS / FAIL / PENDING
  inspector_name    VARCHAR(100),
  remark            TEXT,
  created_at        TIMESTAMP    NOT NULL DEFAULT NOW(),
  created_by        VARCHAR(50),
  updated_at        TIMESTAMP    NOT NULL DEFAULT NOW(),
  updated_by        VARCHAR(50)
);

CREATE TRIGGER trg_qlt_inspections_updated
  BEFORE UPDATE ON qlt_inspections
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- =====================================================================
-- [품질관리] qlt_defects - 불량
-- =====================================================================
CREATE TABLE IF NOT EXISTS qlt_defects (
  id              SERIAL PRIMARY KEY,
  defect_no       VARCHAR(50)  NOT NULL UNIQUE,
  defect_date     DATE         NOT NULL,
  item_code       VARCHAR(50)  REFERENCES mas_items(item_code),
  item_name       VARCHAR(200),
  process_code    VARCHAR(50),
  process_name    VARCHAR(200),
  defect_type     VARCHAR(100) NOT NULL,
  defect_qty      NUMERIC(15,3) NOT NULL,
  defect_cause    TEXT,
  action_taken    TEXT,
  created_at      TIMESTAMP    NOT NULL DEFAULT NOW(),
  created_by      VARCHAR(50),
  updated_at      TIMESTAMP    NOT NULL DEFAULT NOW(),
  updated_by      VARCHAR(50)
);

CREATE TRIGGER trg_qlt_defects_updated
  BEFORE UPDATE ON qlt_defects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- =====================================================================
-- 인덱스 생성
-- =====================================================================
CREATE INDEX IF NOT EXISTS idx_mat_receives_date ON mat_receives(receive_date DESC);
CREATE INDEX IF NOT EXISTS idx_mat_receives_item ON mat_receives(item_code);
CREATE INDEX IF NOT EXISTS idx_pro_orders_date ON pro_orders(order_date DESC);
CREATE INDEX IF NOT EXISTS idx_pro_orders_status ON pro_orders(status);
CREATE INDEX IF NOT EXISTS idx_pro_results_date ON pro_results(result_date DESC);
CREATE INDEX IF NOT EXISTS idx_pro_results_order ON pro_results(order_no);
CREATE INDEX IF NOT EXISTS idx_qlt_inspections_date ON qlt_inspections(inspect_date DESC);
CREATE INDEX IF NOT EXISTS idx_qlt_defects_date ON qlt_defects(defect_date DESC);
CREATE INDEX IF NOT EXISTS idx_prd_shipments_date ON prd_shipments(shipment_date DESC);

COMMIT;
