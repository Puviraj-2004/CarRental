# Local development environment

Use the development Compose file for local services. It is intentionally separate from `docker-compose.yml`, which is reserved for production-style deployment.

## One-time setup

1. Copy `.env.dev.example` to `.env.dev` at the repository root.
2. Replace the example passwords and secrets. Do not reuse any value in staging or production.
3. Start the stack:

   ```powershell
   docker compose --env-file .env.dev -f docker-compose.dev.yml up --build
   ```

The backend regenerates Prisma Client from the mounted schema and applies committed Prisma migrations before it starts. This also refreshes the client in the persistent node_modules volume after schema changes. The frontend is available at `http://localhost:3000`, the GraphQL backend at `http://localhost:4000/graphql`, and Mailpit at `http://localhost:8025`.

Use the optional database viewer only when needed:

```powershell
docker compose --env-file .env.dev -f docker-compose.dev.yml --profile tools up --build
```

pgAdmin is then available at `http://localhost:5050`. Connect to host `db`, port `5432`, using the PostgreSQL values from `.env.dev`.

## Daily commands

```powershell
# Follow backend logs
docker compose --env-file .env.dev -f docker-compose.dev.yml logs -f backend

# Apply a newly added migration without recreating containers
docker compose --env-file .env.dev -f docker-compose.dev.yml exec backend npx prisma migrate deploy

# Seed the development Super Admin
docker compose --env-file .env.dev -f docker-compose.dev.yml exec backend npm run seed

# Stop containers while retaining database and Redis volumes
docker compose --env-file .env.dev -f docker-compose.dev.yml down
```

The source folders are mounted into the application containers. Next.js refreshes frontend changes. Restart the backend container after a backend TypeScript change until a dedicated backend watcher is introduced:

```powershell
docker compose --env-file .env.dev -f docker-compose.dev.yml restart backend
```

For faster page navigation after the current feature work is ready, use the optimized Next.js server instead of the development server:

```powershell
cd Car_Rental_Frontend
npm run build
npm start
```

The shortcut `npm run start:production` runs both commands. `npm start` serves the last successful `.next` build and does not watch source files; return to `npm run dev` when actively editing frontend code. The production Dockerfile already uses `npm start` after building the image.

To use the same optimized server inside Docker while keeping the development database, Redis, backend, and Mailpit services, build the frontend container output once and start it with the fast override:

```powershell
Remove-Item -LiteralPath .\Car_Rental_Frontend\.next -Recurse -Force -ErrorAction SilentlyContinue
docker compose --env-file .env.dev -f docker-compose.dev.yml run --rm frontend npm run build
docker compose --env-file .env.dev -f docker-compose.dev.yml -f docker-compose.fast.yml up -d frontend
```

The frontend source directory is mounted in the development compose file, while `.next` is kept in a named Docker volume shared by the build and frontend containers. This prevents stale host build artifacts from affecting the container. After frontend changes, run the build command again before restarting the fast frontend. To return to hot reload, stop the fast frontend and start the normal development stack:

```powershell
docker compose --env-file .env.dev -f docker-compose.dev.yml -f docker-compose.fast.yml stop frontend
docker compose --env-file .env.dev -f docker-compose.dev.yml up -d frontend
```

## OTP and email testing

The development stack sets `MAIL_TRANSPORT=smtp` and sends emails to Mailpit. Register or resend an OTP, then open `http://localhost:8025` to read the message. OTPs must never be copied from backend logs, browser console output, or test fixtures.

## Stripe Test Mode

Add Stripe Test Mode values to `.env.dev`:

```text
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

Start a local Stripe CLI listener and copy the printed signing secret into `STRIPE_WEBHOOK_SECRET` in `.env.dev`:

```powershell
stripe listen --forward-to http://localhost:4000/webhook
```

Restart the backend after changing the secret. Test a successful payment, failed payment, checkout expiry, duplicate webhook delivery, cancellation after checkout, and refunds. Use Stripe test cards only.

## OCR and storage testing

M1 will add Cloudflare R2 and Google Document AI. When that work starts, development must use a separate R2 development bucket or prefix and a separate EU Document AI development processor/service account. Use synthetic or redacted documents only; never upload customer identity documents to a development environment.

## Resetting local data

This removes local Docker volumes and all local development database and Redis data. It does not affect staging or production.

```powershell
docker compose --env-file .env.dev -f docker-compose.dev.yml down -v
```
## Fast production-style Docker restart

Build the production images only after code or dependency changes:

```powershell
docker compose --env-file .env.dev -f docker-compose.prod.yml up -d --build
```

After that, normal restarts do not run npm install or Next.js builds:

```powershell
docker compose --env-file .env.dev -f docker-compose.prod.yml up -d
```
