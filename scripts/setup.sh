#!/bin/bash
# ===========================================
# Expense Tracker – Setup Script
# Chạy script này sau khi có Supabase credentials
# ===========================================

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}======================================${NC}"
echo -e "${BLUE}  Expense Tracker – Setup Script      ${NC}"
echo -e "${BLUE}======================================${NC}\n"

# ---- Step 1: Check prerequisites ----
echo -e "${YELLOW}[1/5] Kiểm tra prerequisites...${NC}"

if ! command -v node &> /dev/null; then
  echo -e "${RED}✗ Node.js chưa được cài. Vui lòng cài tại https://nodejs.org${NC}"
  exit 1
fi
echo -e "${GREEN}✓ Node.js $(node --version)${NC}"

if ! command -v supabase &> /dev/null; then
  echo -e "${YELLOW}  Đang cài Supabase CLI...${NC}"
  brew install supabase/tap/supabase
fi
echo -e "${GREEN}✓ Supabase CLI $(supabase --version | head -1)${NC}"

if ! command -v vercel &> /dev/null; then
  echo -e "${YELLOW}  Đang cài Vercel CLI...${NC}"
  npm install -g vercel
fi
echo -e "${GREEN}✓ Vercel CLI${NC}"

# ---- Step 2: Collect credentials ----
echo -e "\n${YELLOW}[2/5] Nhập Supabase credentials${NC}"
echo -e "  → Vào https://supabase.com/dashboard → Project Settings → API"
echo ""

read -p "  SUPABASE_URL (https://xxx.supabase.co): " SUPABASE_URL
read -p "  SUPABASE_ANON_KEY: " SUPABASE_ANON_KEY
read -s -p "  SUPABASE_SERVICE_ROLE_KEY (secret): " SERVICE_ROLE_KEY
echo ""
read -p "  SUPABASE_PROJECT_REF (vd: abcdefghijklmn): " PROJECT_REF

# ---- Step 3: Write .env.local ----
echo -e "\n${YELLOW}[3/5] Ghi file .env.local...${NC}"
cat > .env.local << EOF
NEXT_PUBLIC_SUPABASE_URL=${SUPABASE_URL}
NEXT_PUBLIC_SUPABASE_ANON_KEY=${SUPABASE_ANON_KEY}
SUPABASE_SERVICE_ROLE_KEY=${SERVICE_ROLE_KEY}
EOF
echo -e "${GREEN}✓ Đã ghi .env.local${NC}"

# ---- Step 4: Push schema to Supabase ----
echo -e "\n${YELLOW}[4/5] Push schema lên Supabase...${NC}"
echo -e "  Đăng nhập Supabase CLI..."
supabase login

echo -e "  Link project..."
supabase link --project-ref "$PROJECT_REF"

echo -e "  Push migration..."
supabase db push

echo -e "${GREEN}✓ Schema đã được push lên Supabase${NC}"

# ---- Step 5: Deploy to Vercel ----
echo -e "\n${YELLOW}[5/5] Deploy lên Vercel...${NC}"
echo -e "  Đăng nhập Vercel..."
vercel login

echo -e "  Tạo Vercel project và set env vars..."
vercel env add NEXT_PUBLIC_SUPABASE_URL production <<< "$SUPABASE_URL"
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY production <<< "$SUPABASE_ANON_KEY"
vercel env add SUPABASE_SERVICE_ROLE_KEY production <<< "$SERVICE_ROLE_KEY"

echo -e "  Deploy..."
vercel --prod

echo -e "\n${GREEN}======================================${NC}"
echo -e "${GREEN}  ✅ Setup hoàn thành!                 ${NC}"
echo -e "${GREEN}======================================${NC}"
echo -e "\n  Chạy local: ${YELLOW}npm run dev${NC}"
echo -e "  Mở browser: ${YELLOW}http://localhost:3000${NC}\n"
