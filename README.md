# Nexus Tickety

Nexus Tickety is a MERN customer-support helpdesk with role-based access, ticket conversations, a searchable knowledge base, canned replies, email notifications, and automated SLA escalation.

## Requirements

- Node.js 20.19 or newer
- MongoDB 6 or newer
- npm 10 or newer

## Local setup

1. Copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI`, a random `JWT_SECRET` (32+ characters), and a random `INBOUND_EMAIL_SECRET` (24+ characters).
2. Set `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD` (12+ characters) to create the first manager at startup. Existing accounts are not promoted or have passwords changed by this bootstrap.
3. From the repository root, install and launch:

   ```sh
   npm install
   npm run dev
   ```

   The API listens on `http://localhost:5000`; Vite serves the client on `http://localhost:5173`.
4. Open the frontend and sign in with the bootstrap manager. Customers may self-register. Managers create staff accounts through `POST /api/admin/users`.

The database seeds initial SLA targets only when a priority has no policy: low 72h, medium 24h, high 4h, urgent 1h. Change them in **SLA policies**. Ticket assignment uses matching active routing rules; tickets without a matching configured agent remain in the unassigned queue.

Ticket SLA status is computed against the current time while active and against `resolvedAt` when resolved or closed. Existing terminal tickets can be backfilled idempotently with `npm run migrate:sla-status --workspace backend`.

## Environment

See [`backend/.env.example`](backend/.env.example). `CLIENT_ORIGINS` is a comma-separated origin allowlist. HTTPS `*.vercel.app` origins are accepted for preview/production deployments; set explicit `CLIENT_ORIGINS` for other hosted frontend domains. SMTP can be configured for outbound notifications. Without SMTP, email delivery is logged as unconfigured and core ticket workflows continue.

Set `VITE_API_URL` at frontend build time to the deployed API base URL (including `/api`). Do not expose server secrets as frontend variables.

## Inbound email webhook

`POST /api/webhooks/email-inbound` accepts `application/json` with `from` (email or `{ "email", "name" }`), `subject`, `text` or `html`, and `messageId`. The caller must send `X-Webhook-Signature: sha256=<hex>` where `<hex>` is the HMAC-SHA256 of the exact raw request body using `INBOUND_EMAIL_SECRET`. Replies with an `NXT-####` reference in the subject append to that sender's ticket; otherwise a new email-origin ticket is created.

## API overview

- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `GET|POST /api/tickets`, `GET|PATCH /api/tickets/:id`, `POST /api/tickets/:id/messages`
- `GET /api/knowledge-base`, `GET /api/knowledge-base/:slug` and staff article CRUD
- Agent/manager canned reply CRUD at `/api/canned-replies`
- Manager dashboards, user management, SLA policies and routing rules at `/api/admin`
- `GET /api/health`

Authenticated API calls use `Authorization: Bearer <access-token>`. Customers are limited to their own tickets; agents see assigned or matching-department tickets; managers have organization-wide access. Internal notes are never returned to customers.

## Checks

```sh
npm test --workspace backend
npm run build --workspace frontend
npm run lint --workspace frontend
```
