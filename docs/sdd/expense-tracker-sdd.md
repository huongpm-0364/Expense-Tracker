# Expense Tracker – Software Design Document (SDD)

**Date:** 23/03/2026  
**Status:** Approved  
**Version:** 1.0

---

## 1. Tổng quan hệ thống

### Mục tiêu
Xây dựng ứng dụng web theo dõi thu/chi cá nhân, cho phép người dùng ghi nhận giao dịch, phân loại danh mục, xem báo cáo Dashboard theo ngày/tuần/tháng, lọc/tìm kiếm và export CSV.

### Tech Stack

| Component | Technology | Lý do chọn |
|-----------|-----------|------------|
| Frontend | Next.js 15 + App Router | SSR/SSG, file-based routing, API routes tích hợp |
| Language | TypeScript | Type safety, DX tốt |
| Styling | Tailwind CSS | Utility-first, nhanh, consistent |
| Database | Supabase (PostgreSQL) | Realtime, Auth, RLS built-in |
| Auth | Supabase Auth | JWT, OAuth, session management |
| Charts | Recharts | Responsive, composable |
| Forms | React Hook Form + Zod | Validation schema-first |
| Deploy | Vercel | Zero-config Next.js deploy |
| MCP | Context7 | AI-assisted development |
| SDD | SpecKit (custom) | Automated spec generation |

---

## 2. Architecture

```
┌─────────────────────────────────────────────────────┐
│                      CLIENT                         │
│  ┌──────────────┐  ┌────────────┐  ┌─────────────┐ │
│  │  Dashboard   │  │Transactions│  │  Categories │ │
│  └──────┬───────┘  └─────┬──────┘  └──────┬──────┘ │
│         └────────────────┼────────────────┘         │
│                    API Layer                         │
│         ┌───────────────────────────────┐            │
│         │  Next.js Route Handlers       │            │
│         │  /api/transactions            │            │
│         │  /api/categories              │            │
│         │  /api/dashboard               │            │
│         └───────────────┬───────────────┘            │
└─────────────────────────┼───────────────────────────┘
                          │ Supabase JS SDK
                ┌─────────┴──────────┐
                │      SUPABASE      │
                │  ┌──────────────┐  │
                │  │  PostgreSQL  │  │
                │  │  - profiles  │  │
                │  │  - categories│  │
                │  │  - transactions│ │
                │  └──────────────┘  │
                │  ┌──────────────┐  │
                │  │  Auth (JWT)  │  │
                │  └──────────────┘  │
                └────────────────────┘
```

---

## 3. Database Schema

### profiles
| Column | Type | Description |
|--------|------|-------------|
| id | UUID (PK) | = auth.users.id |
| email | TEXT | Email người dùng |
| full_name | TEXT | Tên đầy đủ |
| currency | TEXT | Đơn vị tiền tệ |
| created_at | TIMESTAMPTZ | |

### categories
| Column | Type | Description |
|--------|------|-------------|
| id | UUID (PK) | |
| user_id | UUID (FK) | → profiles.id |
| name | TEXT | Tên danh mục |
| type | ENUM | income / expense |
| color | TEXT | Hex color |
| icon | TEXT | Lucide icon name |
| is_default | BOOLEAN | Danh mục mặc định |

### transactions
| Column | Type | Description |
|--------|------|-------------|
| id | UUID (PK) | |
| user_id | UUID (FK) | → profiles.id |
| category_id | UUID (FK) | → categories.id |
| type | ENUM | income / expense |
| amount | DECIMAL(15,2) | Số tiền |
| description | TEXT | Mô tả |
| note | TEXT | Ghi chú thêm |
| transaction_date | DATE | Ngày giao dịch |

---

## 4. API Design

### Authentication
Tất cả API đều yêu cầu xác thực qua Supabase session cookie.  
Row Level Security (RLS) được bật ở DB level.

### Endpoints

#### Transactions
```
GET    /api/transactions           - Lấy danh sách (filter, search, pagination)
POST   /api/transactions           - Tạo mới
GET    /api/transactions/:id       - Lấy chi tiết
PUT    /api/transactions/:id       - Cập nhật
DELETE /api/transactions/:id       - Xóa
```

#### Categories
```
GET    /api/categories             - Lấy danh sách
POST   /api/categories             - Tạo mới
PUT    /api/categories/:id         - Cập nhật
DELETE /api/categories/:id         - Xóa
```

#### Dashboard
```
GET    /api/dashboard?year=&month= - Summary + charts data
```

### Query Parameters (GET /api/transactions)
| Param | Type | Default | Description |
|-------|------|---------|-------------|
| type | string | all | income / expense / all |
| category_id | UUID | - | Lọc theo danh mục |
| date_from | DATE | - | Từ ngày |
| date_to | DATE | - | Đến ngày |
| search | string | - | Tìm kiếm trong description |
| sort_by | string | transaction_date | Cột sort |
| sort_order | string | desc | asc / desc |
| page | number | 1 | Trang |
| per_page | number | 20 | Số mục/trang |

---

## 5. UI/UX Design

### Pages
| Route | Component | Description |
|-------|-----------|-------------|
| `/auth/login` | LoginPage | Form đăng nhập |
| `/auth/register` | RegisterPage | Form đăng ký |
| `/dashboard` | DashboardPage | Charts, summary, recent transactions |
| `/transactions` | TransactionsPage | Bảng giao dịch + filter + form |
| `/categories` | CategoriesPage | Grid danh mục + form |

### Layout
- **Desktop**: Sidebar cố định 240px + main content
- **Mobile**: Top bar + slide-in drawer

---

## 6. Security

- Row Level Security (RLS) đảm bảo user chỉ thấy data của mình
- Middleware kiểm tra session trước khi vào protected routes
- Zod validation ở API layer
- CSRF protected bởi Supabase SSR cookies

---

## 7. SpecKit SDD Commands

```bash
# Tạo SDD cho feature mới
node .speckit/commands/sdd.js feature

# Tạo SDD cho bug fix
node .speckit/commands/sdd.js bugfix
```

### Flows available
| Flow | Description |
|------|-------------|
| `feature` | SDD đầy đủ: requirements → data model → API → UI → implementation |
| `bugfix` | Bug report → root cause → fix plan |
