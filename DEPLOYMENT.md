# Deployment Guide — KPink Studio

## 1. Environment Variables
Copy `.env.example` to `.env` and configure:
- `DATABASE_URL` & `DIRECT_URL` (Neon PostgreSQL)
- `AUTH_SECRET` (minimum 32-character random secret)
- `NEXT_PUBLIC_SITE_URL` (e.g. `https://kpinkstudio.com`)
- Optional: `AI_PROVIDER_API_KEY`, `OBJECT_STORAGE_*`, `REDIS_URL`

## 2. Database Migration
```bash
npx prisma generate
npx prisma migrate deploy
```

## 3. Build & Start
```bash
npm run build
npm start
```
