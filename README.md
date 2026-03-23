# 💰 Expense Tracker

> Ứng dụng quản lý chi tiêu cá nhân – theo dõi thu/chi, phân loại danh mục và báo cáo tài chính hằng tháng.

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://typescriptlang.org)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-green?logo=supabase)](https://supabase.com)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38bdf8?logo=tailwindcss)](https://tailwindcss.com)

---

## 📋 Mục lục

- [🎯 Tổng quan](#tong-quan)
- [✨ Tính năng](#tinh-nang)
- [🛠 Tech Stack](#tech-stack)
- [🏗 Kiến trúc hệ thống](#kien-truc)
- [🗄 Database Schema](#database-schema)
- [📡 API Reference](#api-reference)
- [📁 Cấu trúc thư mục](#cau-truc)
- [🚀 Cài đặt & Chạy local](#cai-dat)
- [🔐 Biến môi trường](#bien-moi-truong)
- [🤖 MCP Setup](#mcp-setup)
- [📋 SpecKit SDD](#speckit-sdd)
- [🚢 Deploy](#deploy)
- [📜 Scripts](#scripts)

---

<a id="tong-quan"></a>
## 🎯 Tổng quan

**Expense Tracker** là ứng dụng web quản lý tài chính cá nhân giúp người dùng:

- Ghi nhận các khoản **thu nhập** và **chi tiêu** hàng ngày
- Phân loại giao dịch theo **danh mục** với màu sắc và icon tuỳ chỉnh
- Xem **báo cáo trực quan** (biểu đồ cột, biểu đồ tròn) theo từng tháng
- **Lọc, tìm kiếm** giao dịch theo nhiều tiêu chí
- **Xuất CSV** để phân tích bên ngoài

---

<a id="tinh-nang"></a>
## ✨ Tính năng

### 🔐 Xác thực
- Đăng ký tài khoản bằng email/password
- Đăng nhập, đăng xuất
- Bảo vệ route: tự động redirect nếu chưa đăng nhập
- Row Level Security (RLS): dữ liệu hoàn toàn riêng tư theo user

### 📊 Dashboard
- **Tóm tắt tháng**: Tổng thu nhập, tổng chi tiêu, số dư
- **Biểu đồ cột** (Bar Chart): Thu/chi theo từng ngày trong tháng
- **Biểu đồ tròn** (Pie Chart): Phân bổ chi tiêu theo danh mục
- **Giao dịch gần đây**: 5 giao dịch mới nhất
- Điều hướng **tháng trước/sau** dễ dàng

### 💸 Quản lý Giao dịch
- Thêm/sửa/xóa giao dịch thu nhập và chi tiêu
- Chọn danh mục, mô tả, ghi chú, ngày giao dịch
- **Lọc** theo loại (thu/chi), danh mục, khoảng thời gian
- **Tìm kiếm** theo mô tả (full-text search)
- **Sắp xếp** theo ngày, số tiền
- **Phân trang** (20 giao dịch/trang)
- **Xuất CSV** với encoding UTF-8 (mở được bằng Excel)

### 🏷️ Quản lý Danh mục
- Tạo/sửa/xóa danh mục cho thu nhập và chi tiêu
- Tuỳ chỉnh **tên**, **màu sắc** (color picker + preset), **icon**
- 12 danh mục mặc định được tạo sẵn khi đăng ký

### 📱 Responsive Design
- **Desktop**: Sidebar cố định bên trái
- **Mobile**: Thanh top bar + drawer menu

---

<a id="tech-stack"></a>
## 🛠 Tech Stack

| Thành phần | Công nghệ | Phiên bản | Lý do chọn |
|-----------|----------|-----------|------------|
| **Framework** | Next.js | 16.2 | App Router, API Routes, SSR/SSG tích hợp |
| **Language** | TypeScript | 5 | Type safety, DX tốt, ít bug runtime |
| **Styling** | Tailwind CSS | 4 | Utility-first, nhất quán, responsive dễ dàng |
| **Database** | Supabase (PostgreSQL) | latest | Realtime, RLS bảo mật, Auth tích hợp |
| **Auth** | Supabase Auth | latest | JWT, session management, OAuth-ready |
| **Charts** | Recharts | 3.8 | Composable, responsive, TypeScript support |
| **Forms** | React Hook Form + Zod | 7.x + 4.x | Performance cao, validation schema-first |
| **Icons** | Lucide React | 0.577 | Tree-shakable, consistent design |
| **Date** | date-fns | 4 | Lightweight, immutable, i18n |
| **State** | Zustand | 5 | Minimal boilerplate, TypeScript native |
| **Deploy** | Vercel | — | Zero-config Next.js, edge network |

---

<a id="kien-truc"></a>
## 🏗 Kiến trúc hệ thống

```
┌─────────────────────────────────────────────────────────────┐
│                        BROWSER (Client)                     │
│                                                             │
│  ┌─────────────┐  ┌─────────────────┐  ┌────────────────┐  │
│  │  Dashboard  │  │  Transactions   │  │   Categories   │  │
│  │  (charts)   │  │  (CRUD+filter)  │  │  (CRUD+color)  │  │
│  └──────┬──────┘  └───────┬─────────┘  └───────┬────────┘  │
│         └─────────────────┼────────────────────┘           │
│                     fetch() / API calls                     │
└─────────────────────────────┼───────────────────────────────┘
                              │
┌─────────────────────────────▼───────────────────────────────┐
│                  Next.js Server (Vercel Edge)                │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              src/proxy.ts (Auth Guard)               │   │
│  │  - Kiểm tra session Supabase trên mọi request        │   │
│  │  - Redirect /auth/login nếu chưa đăng nhập          │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │                  API Route Handlers                  │   │
│  │  GET/POST   /api/transactions                        │   │
│  │  GET/PUT/DELETE /api/transactions/[id]               │   │
│  │  GET/POST   /api/categories                          │   │
│  │  PUT/DELETE /api/categories/[id]                     │   │
│  │  POST       /api/categories/seed                     │   │
│  │  GET        /api/dashboard                           │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────┬───────────────────────────────┘
                              │ Supabase JS SDK (server-side)
┌─────────────────────────────▼───────────────────────────────┐
│                         SUPABASE                            │
│                                                             │
│  ┌────────────────────┐    ┌──────────────────────────────┐ │
│  │  PostgreSQL DB     │    │       Auth Service           │ │
│  │  - profiles        │    │  - Email/Password signup     │ │
│  │  - categories      │    │  - JWT session management    │ │
│  │  - transactions    │    │  - Auto-confirm (dev mode)   │ │
│  │  Row Level Security│    └──────────────────────────────┘ │
│  └────────────────────┘                                     │
└─────────────────────────────────────────────────────────────┘
```

### Luồng xác thực

```
User request
    │
    ▼
proxy.ts (Next.js Proxy)
    │
    ├── Env chưa config? → NextResponse.next() (bypass)
    │
    ├── Supabase.auth.getUser()
    │       │
    │       ├── Chưa login + truy cập protected route
    │       │       └── Redirect → /auth/login
    │       │
    │       ├── Đã login + truy cập /auth/*
    │       │       └── Redirect → /dashboard
    │       │
    │       └── Hợp lệ → NextResponse.next()
```

---

<a id="database-schema"></a>
## 🗄 Database Schema

### Bảng `profiles`
Tự động tạo khi user đăng ký (trigger từ `auth.users`)

| Cột | Kiểu | Mô tả |
|-----|------|-------|
| `id` | UUID (PK) | Liên kết với `auth.users.id` |
| `email` | TEXT | Email người dùng |
| `full_name` | TEXT | Họ và tên |
| `avatar_url` | TEXT | URL ảnh đại diện |
| `currency` | TEXT | Đơn vị tiền tệ (mặc định: VND) |
| `created_at` | TIMESTAMPTZ | Thời điểm tạo |
| `updated_at` | TIMESTAMPTZ | Thời điểm cập nhật |

### Bảng `categories`

| Cột | Kiểu | Mô tả |
|-----|------|-------|
| `id` | UUID (PK) | |
| `user_id` | UUID (FK) | → `profiles.id` |
| `name` | TEXT | Tên danh mục |
| `type` | ENUM | `income` \| `expense` |
| `color` | TEXT | Mã màu hex (VD: `#ef4444`) |
| `icon` | TEXT | Tên Lucide icon |
| `is_default` | BOOLEAN | Danh mục mặc định của hệ thống |

### Bảng `transactions`

| Cột | Kiểu | Mô tả |
|-----|------|-------|
| `id` | UUID (PK) | |
| `user_id` | UUID (FK) | → `profiles.id` |
| `category_id` | UUID (FK, nullable) | → `categories.id` |
| `type` | ENUM | `income` \| `expense` |
| `amount` | DECIMAL(15,2) | Số tiền (> 0) |
| `description` | TEXT | Mô tả giao dịch |
| `note` | TEXT | Ghi chú thêm |
| `transaction_date` | DATE | Ngày giao dịch |
| `created_at` | TIMESTAMPTZ | |
| `updated_at` | TIMESTAMPTZ | |

### Indexes

```sql
idx_transactions_user_id      -- Lọc theo user
idx_transactions_date         -- Lọc theo ngày
idx_transactions_type         -- Lọc theo loại
idx_transactions_category_id  -- Join với categories
idx_categories_user_id        -- Lọc categories theo user
```

### Row Level Security (RLS)

Tất cả các bảng đều bật RLS. Mỗi policy đảm bảo:
```
auth.uid() = user_id
```
User chỉ có thể đọc/ghi/xóa **dữ liệu của chính mình**.

---

<a id="api-reference"></a>
## 📡 API Reference

> Tất cả endpoints yêu cầu xác thực qua Supabase session cookie.

### Transactions

#### `GET /api/transactions`
Lấy danh sách giao dịch với filter và phân trang.

**Query Parameters:**

| Param | Kiểu | Mặc định | Mô tả |
|-------|------|---------|-------|
| `type` | `all\|income\|expense` | `all` | Lọc theo loại |
| `category_id` | UUID | — | Lọc theo danh mục |
| `date_from` | DATE (yyyy-MM-dd) | — | Từ ngày |
| `date_to` | DATE (yyyy-MM-dd) | — | Đến ngày |
| `search` | string | — | Tìm trong `description` (case-insensitive) |
| `sort_by` | `transaction_date\|amount\|created_at` | `transaction_date` | Cột sắp xếp |
| `sort_order` | `asc\|desc` | `desc` | Chiều sắp xếp |
| `page` | number | `1` | Trang hiện tại |
| `per_page` | number | `20` | Số bản ghi/trang |

**Response:**
```json
{
  "data": [{ "id": "uuid", "type": "expense", "amount": 150000, "category": {...}, ... }],
  "total": 42,
  "page": 1,
  "per_page": 20,
  "total_pages": 3
}
```

#### `POST /api/transactions`
Tạo giao dịch mới.

**Request Body:**
```json
{
  "type": "expense",
  "amount": 150000,
  "description": "Ăn trưa",
  "note": "Với đồng nghiệp",
  "transaction_date": "2026-03-23",
  "category_id": "uuid"
}
```

#### `GET /api/transactions/:id`
Lấy chi tiết một giao dịch.

#### `PUT /api/transactions/:id`
Cập nhật giao dịch (body giống POST).

#### `DELETE /api/transactions/:id`
Xóa giao dịch.

---

### Categories

#### `GET /api/categories`
Lấy tất cả danh mục của user, sắp xếp theo tên.

#### `POST /api/categories`
Tạo danh mục mới.

```json
{
  "name": "Cafe",
  "type": "expense",
  "color": "#f97316",
  "icon": "coffee"
}
```

#### `PUT /api/categories/:id`
Cập nhật danh mục.

#### `DELETE /api/categories/:id`
Xóa danh mục (transactions liên quan sẽ có `category_id = NULL`).

#### `POST /api/categories/seed`
Tạo 12 danh mục mặc định cho user (chỉ chạy nếu user chưa có danh mục nào).

---

### Dashboard

#### `GET /api/dashboard?year=2026&month=3`

**Response:**
```json
{
  "summary": {
    "total_income": 20000000,
    "total_expense": 8500000,
    "net_balance": 11500000
  },
  "categorySummaries": [
    {
      "category_id": "uuid",
      "category_name": "Ăn uống",
      "category_color": "#ef4444",
      "type": "expense",
      "total": 2000000,
      "count": 15,
      "percentage": 23.5
    }
  ],
  "dailyBalances": [
    { "date": "2026-03-01", "income": 0, "expense": 150000, "balance": -150000 }
  ],
  "recentTransactions": [...]
}
```

---

<a id="cau-truc"></a>
## 📁 Cấu trúc thư mục

```
expense-tracker/
├── src/
│   ├── app/
│   │   ├── (app)/                    # Route group - có Sidebar layout
│   │   │   ├── layout.tsx            # AppLayout: Sidebar + main content
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx          # Dashboard với charts
│   │   │   ├── transactions/
│   │   │   │   └── page.tsx          # Danh sách + CRUD + filter + export
│   │   │   └── categories/
│   │   │       └── page.tsx          # Grid danh mục + CRUD
│   │   ├── auth/
│   │   │   ├── login/page.tsx        # Form đăng nhập
│   │   │   └── register/page.tsx     # Form đăng ký
│   │   ├── api/
│   │   │   ├── transactions/
│   │   │   │   ├── route.ts          # GET (list+filter), POST
│   │   │   │   └── [id]/route.ts     # GET, PUT, DELETE
│   │   │   ├── categories/
│   │   │   │   ├── route.ts          # GET, POST
│   │   │   │   ├── [id]/route.ts     # PUT, DELETE
│   │   │   │   └── seed/route.ts     # POST (seed defaults)
│   │   │   └── dashboard/route.ts    # GET (summary + charts data)
│   │   ├── layout.tsx                # Root layout (font, metadata)
│   │   └── page.tsx                  # Redirect → /dashboard
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Button.tsx            # Variants: primary/secondary/danger/ghost/outline
│   │   │   ├── Input.tsx             # Label, error, helper text
│   │   │   ├── Select.tsx            # Dropdown với options array
│   │   │   ├── Card.tsx              # Card, CardHeader, CardContent, CardTitle
│   │   │   └── Modal.tsx             # Dialog với backdrop, ESC key, scroll lock
│   │   ├── layout/
│   │   │   └── Sidebar.tsx           # Desktop sidebar + Mobile drawer
│   │   └── transactions/
│   │       ├── TransactionForm.tsx   # Form tạo/sửa giao dịch (RHF + Zod)
│   │       └── TransactionTable.tsx  # Bảng + phân trang + delete confirm
│   ├── hooks/
│   │   ├── useTransactions.ts        # Fetch + refetch transactions với filters
│   │   └── useCategories.ts          # Fetch + refetch categories
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts             # Browser Supabase client (với guard env)
│   │   │   └── server.ts             # Server Supabase client (SSR cookies)
│   │   └── utils.ts                  # formatCurrency, formatDate, exportCSV, cn()
│   ├── types/
│   │   └── index.ts                  # TypeScript interfaces & types
│   └── proxy.ts                      # Auth guard (Next.js Proxy)
├── supabase/
│   ├── schema.sql                    # Schema đầy đủ để chạy thủ công
│   ├── config.toml                   # Supabase CLI config
│   └── migrations/
│       └── 20260323111513_initial_schema.sql  # Migration file
├── .speckit/
│   ├── config.yml                    # SpecKit configuration
│   ├── flows/
│   │   ├── feature.yml               # SDD flow cho tính năng mới
│   │   └── bugfix.yml                # SDD flow cho bug fix
│   ├── templates/
│   │   └── requirements.md           # Template document
│   └── commands/
│       └── sdd.js                    # CLI command tạo SDD
├── docs/
│   └── sdd/
│       └── expense-tracker-sdd.md    # SDD chính của project
├── scripts/
│   └── setup.sh                      # Script setup tự động
├── .mcp.json                         # MCP Server config (Context7 + Supabase)
├── .env.local                        # Biến môi trường (không commit)
├── .env.example                      # Template biến môi trường
├── vercel.json                       # Vercel deploy config
└── package.json
```

---

<a id="cai-dat"></a>
## 🚀 Cài đặt & Chạy local

### Yêu cầu
- Node.js >= 18
- npm >= 9
- Tài khoản [Supabase](https://supabase.com) (miễn phí)

### Bước 1: Clone và cài dependencies

```bash
git clone <repo-url>
cd expense-tracker
npm install
```

### Bước 2: Tạo Supabase project

1. Vào [supabase.com/dashboard](https://supabase.com/dashboard) → **New project**
2. Chọn region: **Southeast Asia (Singapore)**
3. Đợi ~2 phút để provision

### Bước 3: Cấu hình biến môi trường

```bash
cp .env.example .env.local
```

Mở `.env.local` và điền:
```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...
```

> Lấy ở: **Supabase Dashboard → Project Settings → Data API**

### Bước 4: Push database schema

```bash
# Cài Supabase CLI nếu chưa có
brew install supabase/tap/supabase

# Lấy access token tại: supabase.com/dashboard/account/tokens
export SUPABASE_ACCESS_TOKEN="sbp_xxx..."

# Link và push
supabase link --project-ref <project-ref>
supabase db push
```

Hoặc chạy thủ công: copy nội dung `supabase/schema.sql` vào **SQL Editor** trên Supabase Dashboard.

### Bước 5: Tắt xác nhận email (tùy chọn, cho dev)

```bash
curl -X PATCH \
  "https://api.supabase.com/v1/projects/<project-ref>/config/auth" \
  -H "Authorization: Bearer sbp_xxx..." \
  -H "Content-Type: application/json" \
  -d '{"mailer_autoconfirm": true}'
```

### Bước 6: Chạy dev server

```bash
npm run dev
# → http://localhost:3000
```

---

<a id="bien-moi-truong"></a>
## 🔐 Biến môi trường

| Biến | Bắt buộc | Mô tả |
|------|---------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | URL của Supabase project |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | Public anon key (an toàn để expose client-side) |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ | Service role key (chỉ dùng server-side, **không expose**) |

---

<a id="mcp-setup"></a>
## 🤖 MCP Setup

Project tích hợp **Model Context Protocol (MCP)** để hỗ trợ AI coding assistant (GitHub Copilot, Claude...).

File cấu hình: `.mcp.json`

```json
{
  "mcpServers": {
    "context7": {
      "command": "npx",
      "args": ["-y", "@upstash/context7-mcp@latest"]
    },
    "supabase": {
      "command": "npx",
      "args": ["-y", "@supabase/mcp-server-supabase@latest",
               "--supabase-url", "${NEXT_PUBLIC_SUPABASE_URL}",
               "--supabase-key", "${SUPABASE_SERVICE_ROLE_KEY}"]
    }
  }
}
```

### Servers được cấu hình

| Server | Package | Dùng cho |
|--------|---------|---------|
| **Context7** | `@upstash/context7-mcp` | Tra cứu docs Next.js, React, Supabase realtime |
| **Supabase** | `@supabase/mcp-server-supabase` | Query DB, xem schema, debug trực tiếp |

---

<a id="speckit-sdd"></a>
## 📋 SpecKit SDD

Project sử dụng **SpecKit** để tạo tài liệu thiết kế phần mềm (Software Design Document) tự động.

### Tạo SDD cho tính năng mới

```bash
npm run sdd feature
# hoặc
node .speckit/commands/sdd.js feature
```

CLI sẽ hỏi từng bước:
1. **Thu thập yêu cầu**: Tên tính năng, user story, acceptance criteria
2. **Thiết kế data model**: Entities, relationships
3. **Thiết kế API**: Endpoints, authentication
4. **Thiết kế UI/UX**: Pages, user flow
5. **Kế hoạch triển khai**: Tasks, estimated time

Output: file `.md` trong `docs/sdd/`

### Tạo SDD cho bug fix

```bash
npm run sdd bugfix
```

### Flows có sẵn

| Flow | File | Mô tả |
|------|------|-------|
| `feature` | `.speckit/flows/feature.yml` | Quy trình thiết kế tính năng đầy đủ |
| `bugfix` | `.speckit/flows/bugfix.yml` | Phân tích và kế hoạch fix bug |

---

<a id="deploy"></a>
## 🚢 Deploy

### Vercel (Khuyến nghị)

Vercel là nền tảng deploy tốt nhất cho Next.js — free tier, public URL ngay, region Singapore.

#### Bước 1: Cài Vercel CLI

```bash
npm i -g vercel
```

#### Bước 2: Đăng nhập

```bash
vercel login
```

> Nếu chưa có tài khoản, đăng ký tại [vercel.com](https://vercel.com) (free).

#### Bước 3: Link project

Chạy lần đầu tiên để tạo liên kết giữa thư mục local và project trên Vercel:

```bash
cd expense-tracker
vercel link --yes
```

#### Bước 4: Set environment variables

```bash
# Thêm từng biến vào môi trường production
printf "<NEXT_PUBLIC_SUPABASE_URL>" | vercel env add NEXT_PUBLIC_SUPABASE_URL production
printf "<NEXT_PUBLIC_SUPABASE_ANON_KEY>" | vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY production
printf "<SUPABASE_SERVICE_ROLE_KEY>" | vercel env add SUPABASE_SERVICE_ROLE_KEY production
```

> Thay `<...>` bằng giá trị thực từ file `.env.local`.  
> Hoặc thêm thủ công tại **Vercel Dashboard → Project → Settings → Environment Variables**.

#### Bước 5: Deploy production

```bash
vercel --prod
```

Sau khi deploy xong, Vercel trả về 2 URL:
- **Deployment URL** (unique mỗi lần): `https://expense-tracker-xxxx.vercel.app`
- **Alias URL** (cố định, dùng để share): `https://expense-tracker-one-alpha-16.vercel.app`

#### Redeploy (các lần sau)

```bash
vercel --prod
```

#### Xem logs production

```bash
vercel logs --prod
```

#### Kiểm tra danh sách deployments

```bash
vercel ls
```

#### Rollback về bản cũ

```bash
# Xem danh sách deployments
vercel ls

# Promote một deployment cũ lên production
vercel promote <deployment-url>
```

#### Xóa deployment

```bash
vercel rm <deployment-url>
```

#### Quản lý env vars

```bash
# Xem tất cả env vars
vercel env ls

# Xóa một env var
vercel env rm VARIABLE_NAME production

# Pull env vars về local (tạo .env.local)
vercel env pull .env.local
```

---

### Deploy lần đầu — checklist đầy đủ

```bash
# 1. Cài CLI
npm i -g vercel

# 2. Login
vercel login

# 3. Build kiểm tra trước
npm run build

# 4. Link project
vercel link --yes

# 5. Set env vars
printf "https://xxx.supabase.co" | vercel env add NEXT_PUBLIC_SUPABASE_URL production
printf "<anon_key>" | vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY production
printf "<service_role_key>" | vercel env add SUPABASE_SERVICE_ROLE_KEY production

# 6. Deploy
vercel --prod
```

---

<a id="scripts"></a>
## 📜 Scripts

| Script | Lệnh | Mô tả |
|--------|------|-------|
| `dev` | `npm run dev` | Chạy development server (port 3000) |
| `build` | `npm run build` | Build production |
| `start` | `npm run start` | Chạy production server |
| `type-check` | `npm run type-check` | Kiểm tra TypeScript errors |
| `lint` | `npm run lint` | Chạy ESLint |
| `db:push` | `npm run db:push` | Push migration lên Supabase |
| `db:reset` | `npm run db:reset` | Reset database (cẩn thận!) |
| `db:types` | `npm run db:types` | Generate TypeScript types từ DB schema |
| `sdd` | `npm run sdd [flow]` | Tạo SDD document |
| `setup` | `npm run setup` | Chạy setup script tự động |
