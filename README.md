# Personal Export Store Demo (Next.js)

Local dev:

```powershell
cd "C:\Users\Administrator\Desktop\learnProject\myproject\foreignSaleWebsite"
npm install
# copy .env.example to .env and fill DATABASE_URL, SESSION_PASSWORD, CRON_SECRET, ADMIN_*
npm run db:deploy
npm run db:seed
npm run dev
```

Build:

```powershell
npm run build
```

Data source:

- v0 demo content: `content/site.ts`
- v1 backend uses Postgres via Prisma: `prisma/schema.prisma`

Deployment:

- Vercel: `vercel.json` schedules `/api/cron/expire-orders` every minute
