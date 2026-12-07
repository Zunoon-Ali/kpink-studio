# Security Architecture — KPink Studio

## Implemented Controls
- **Authentication:** `bcryptjs` (cost 12) password hashing, `jose` HS256 JWT stored in `HttpOnly`, `SameSite=Lax` cookies (`Secure` in production), account lockout after 5 failed login attempts.
- **Authorization (RBAC):** Server-side role checks (`requireAdminSession`) on every `/api/admin/*` route and `/admin/*` layout.
- **Input Validation:** Zod schemas (`src/lib/validation/schemas.ts`) at all API trust boundaries.
- **Server-Side Pricing & Atomic Orders:** Cart totals, discounts, delivery fees, and inventory decrements are computed inside `prisma.$transaction` with idempotency key support.
- **Rate Limiting:** Sliding-window rate limiting on login, order creation, and chatbot endpoints.
- **Audit Logging:** Sensitive admin actions (login, branding updates, product creation, order status updates, coupon creation) are recorded in `AuditLog`.

## Remaining Risks & Recommendations
- Enable Redis-backed rate limiting (`REDIS_URL`) for multi-instance deployments.
- Add CSP & HSTS headers in `next.config.ts` for production hosting.
- Configure automated Neon PostgreSQL backups.
