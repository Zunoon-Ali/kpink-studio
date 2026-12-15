# Deployment Guide — KPink Studio

## 1. Environment Variables
Copy `.env.example` to `.env` and configure:
- `DATABASE_URL` & `DIRECT_URL` (Neon PostgreSQL)
- `AUTH_SECRET` (minimum 32-character random secret)
- `NEXT_PUBLIC_SITE_URL` (e.g. `https://kpinkstudio.com`)
- Optional: `AI_PROVIDER_API_KEY`, `REDIS_URL`, SMTP and Google OAuth variables when those features are enabled
- Image uploads use the configured S3-compatible object store in production. Set `OBJECT_STORAGE_ENDPOINT`, `OBJECT_STORAGE_ACCESS_KEY`, `OBJECT_STORAGE_SECRET_KEY`, `OBJECT_STORAGE_BUCKET`, and `OBJECT_STORAGE_REGION`; set `OBJECT_STORAGE_PUBLIC_URL` when the bucket uses a separate public CDN hostname. Local filesystem uploads are enabled only outside production. Uploaded photos are accepted up to 4 MB, converted to WebP, and reduced to at most 250 KB; MP4 videos are limited to 4 MB and 15 seconds.

For Neon, use the PostgreSQL connection strings from the Neon project dashboard. `DATABASE_URL` can use the pooled endpoint for the application; `DIRECT_URL` should use the direct endpoint for Prisma migrations. Keep credentials in the deployment platform's secret settings and never commit them. Both values must use a format supported by the installed Prisma PostgreSQL connector (`postgresql://...` or `postgres://...`).

## 2. Database Migration
```bash
npx prisma generate
npx prisma migrate deploy
npm run cms:verify-db
npm run cms:seed-storefront
# Optional: add hidden CMS review samples
npm run cms:seed-demo
```
`cms:seed-homepage` inserts the starter homepage sections and FAQs only when no homepage sections exist and the homepage seed marker is unset. It never updates existing sections. `cms:seed-demo` inserts missing, clearly labelled demo catalog, blog, FAQ, process and testimonial records. Demo products and taxonomies remain drafts or inactive, blog posts remain unpublished, and the testimonial remains unpublished. Neither command edits existing records, sets stock, assigns images, or creates public customer claims. Review every sample before making it visible.

`cms:seed-storefront` is the complete one-time storefront starter seed and sets `SiteSettings.storefrontSeededAt`. It fills missing homepage and About sections, active categories and collections, basic public FAQs and process steps, four informational blog guides, valid header/footer links, and the configured Instagram link. It does not change existing records, publish demo products, set stock or prices, or publish testimonials. Review and manage its records from the matching Admin CMS modules.

`cms:verify-db` compares the core CMS tables and columns, and migration ledger, using both `DATABASE_URL` and `DIRECT_URL`. Run it before seeding. If it reports different schemas or missing objects while migrations show as applied, prepare a reviewed reconciliation migration from the live schema. Do not reset the database or mark migrations applied to bypass the mismatch.

Before applying migrations to production, verify the selected Neon project and take a database backup or Neon branch snapshot. `migrate deploy` applies pending migrations without resetting existing data. Avoid `migrate reset` and `db push` in production. After deployment, check migration status with `npx prisma migrate status` and verify storefront pages and admin access.

## 3. Object Storage
Production uploads require a public-read URL through the configured S3-compatible bucket/CDN. Provide the storage endpoint, bucket, access key, secret key and region as deployment secrets. Set `OBJECT_STORAGE_PUBLIC_URL` to the stable public base when it differs from the endpoint URL. For Supabase Storage, set the bucket's maximum file size to 4 MB; the upload route stores photos as WebP up to 250 KB and accepts videos up to 4 MB. Test an upload, public image load, replacement and removal after deployment. Local `/public/uploads` storage is for non-production use only and is not durable across ephemeral deployments.

## 4. Build & Start
```bash
npm ci
npx prisma generate
npm run build
npm start
```

## 5. Post-deployment verification and recovery
Confirm `/api/health`, the homepage, product and collection pages, FAQ, blog, and admin login. In the admin, verify a content edit appears on the storefront, then upload and load an image. Keep scheduled Neon backups/retention enabled and take a snapshot before schema changes. To recover, restore to a new Neon branch first, verify application data, then switch the deployment connection string deliberately; do not reset or overwrite the production database as a recovery step.
