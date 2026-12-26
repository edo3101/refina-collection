# Refina Collection — Company Profile Website

Website company profile untuk **Refina Collection** (*Product dan Custom: Fashion & Craft*), dibangun dengan **Golang** (`net/http`) untuk backend API dan **React JS** (`Vite`) untuk frontend.

## Struktur Proyek
- `backend/` — Golang REST API (`/api/health`, `/api/profile`, `/api/products`, `/api/events`, `/api/contact`)
- `frontend/` — React JS + Vite UI dengan integrasi **WhatsApp (`wa.me/6281381157470`)** dan **Gmail**

## Cara Menjalankan

### 1. Jalankan Backend (Golang)
```bash
cd backend
# Opsional: atur alamat Gmail tujuan & SMTP
# export REFINA_GMAIL="alamat_anda@gmail.com"
# export SMTP_HOST="smtp.gmail.com"
# export SMTP_PORT="587"
# export SMTP_USER="alamat_anda@gmail.com"
# export SMTP_PASS="app_password_gmail"
go run .
```
Backend berjalan di `http://localhost:8080`.

### 2. Jalankan Frontend (React JS)
```bash
cd frontend
npm install
npm run dev
```
Frontend berjalan di `http://localhost:5173` (otomatis mem-proxy `/api` ke `http://localhost:8080`).
