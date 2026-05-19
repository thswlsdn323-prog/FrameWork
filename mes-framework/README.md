# MES Framework

React + Vite + Node.js + PostgreSQL 기반 제조실행시스템(MES) 기본 프레임워크

---

## 기술 스택

| 구분 | 기술 |
|------|------|
| Frontend | React 18, Vite 5, Ant Design 5, Zustand, React Router v6, Axios |
| Backend | Node.js, Express 4, JWT 인증 |
| Database | PostgreSQL |
| 공통 | dayjs, bcryptjs |

---

## 프로젝트 구조

```
mes-framework/
├── frontend/                   # React + Vite 프론트엔드
│   └── src/
│       ├── core/               # 공통 핵심 모듈 (재사용)
│       │   ├── api/            # Axios 인스턴스, ApiService 기본 클래스
│       │   ├── hooks/          # useTableData, useModal 커스텀 훅
│       │   ├── store/          # Zustand 상태관리 (authStore)
│       │   └── utils/          # 포맷 유틸리티
│       ├── modules/            # 기능별 모듈
│       │   ├── auth/           # 로그인
│       │   ├── dashboard/      # 대시보드
│       │   ├── master/         # 기준정보 (품목, 공정)
│       │   ├── material/       # 자재관리 (입고, 재고)
│       │   ├── production/     # 생산관리 (작업지시, 실적)
│       │   ├── product/        # 제품관리 (제품, 출하)
│       │   ├── quality/        # 품질관리 (검사, 불량)
│       │   ├── status/         # 현황조회 (생산, 재고)
│       │   └── system/         # 시스템관리 (사용자, 권한)
│       └── shared/             # 공유 컴포넌트 및 상수
│           ├── components/     # SearchForm, DataTable, PageHeader
│           ├── layouts/        # MainLayout (사이드바 + 헤더)
│           └── constants/      # menuConfig, routes
├── backend/                    # Node.js + Express 백엔드
│   └── src/
│       ├── config/             # DB 연결 (pg Pool)
│       ├── middleware/         # JWT 인증, 에러 핸들러
│       ├── modules/            # 기능별 라우터/컨트롤러
│       └── shared/utils/       # 응답 포맷, 페이지네이션, crudController
└── database/
    ├── migrations/             # 01_create_tables.sql
    └── seeds/                  # 02_initial_data.sql
```

---

## 메뉴 구성

| 모듈 | 메뉴 |
|------|------|
| 기준정보 | 품목등록, 공정등록 |
| 자재관리 | 자재입고, 재고현황 |
| 생산관리 | 작업지시, 생산실적 |
| 제품관리 | 제품등록, 출하관리 |
| 품질관리 | 검사등록, 불량관리 |
| 현황조회 | 생산현황, 재고현황 |
| 시스템관리 | 사용자관리, 메뉴권한관리 |

---

## DB 테이블 명명 규칙

| 접두사 | 모듈 |
|--------|------|
| `sys_` | 시스템관리 |
| `mas_` | 기준정보 (Master) |
| `mat_` | 자재관리 (Material) |
| `pro_` | 생산관리 (Production) |
| `prd_` | 제품관리 (Product) |
| `qlt_` | 품질관리 (Quality) |

---

## 시작하기

### 1. PostgreSQL DB 설정

```bash
psql -U postgres
CREATE DATABASE mes_db;
\c mes_db
\i database/migrations/01_create_tables.sql
\i database/seeds/02_initial_data.sql
```

### 2. 백엔드 설정

```bash
cd backend
cp .env.example .env    # .env 파일 수정 (DB 접속 정보, JWT_SECRET)
npm install
npm run dev             # http://localhost:5000
```

### 3. 프론트엔드 설정

```bash
cd frontend
npm install
npm run dev             # http://localhost:3000
```

### 4. 초기 로그인

- **아이디**: admin
- **비밀번호**: admin1234

---

## 공통 모듈 활용 가이드

### 새 모듈 페이지 추가 패턴

```jsx
import useTableData from '@core/hooks/useTableData'
import useModal from '@core/hooks/useModal'
import SearchForm from '@shared/components/SearchForm'
import DataTable from '@shared/components/DataTable'

// 1. API 서비스 인스턴스 생성
const myApi = new ApiService('/my-module/items')

// 2. 훅 사용
const { data, loading, pagination, fetchData } = useTableData(myApi.getList)
const modal = useModal()  // openCreate, openEdit, openView, close
```

### 백엔드 새 CRUD 라우트 추가

```js
// 공통 CRUD 컨트롤러 팩토리 사용
const myCtrl = createCrudController(pool, 'table_name', {
  searchColumns: ['code', 'name'],  // ILIKE 검색 컬럼
  orderBy: 'created_at DESC',
})
router.get('/', myCtrl.getList)
router.post('/', myCtrl.create)
router.put('/:id', myCtrl.update)
router.delete('/:id', myCtrl.remove)
```

---

## API 응답 형식

```json
// 단건/목록 성공
{ "success": true, "message": "성공", "data": { ... } }

// 페이지네이션 목록
{ "success": true, "data": { "list": [...], "total": 100, "page": 1, "pageSize": 20 } }

// 에러
{ "success": false, "message": "에러 메시지" }
```
