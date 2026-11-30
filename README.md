# Family Electricity

A personal electricity-bill tracker for a joint family living across three
floors. The administrator records each two-month bill and the three submeter
readings. The app calculates every floor's usage and divides the complete bill
proportionally.

Family members can use the public dashboard and bill pages without signing in.
Only the approved GitHub account can create, edit, delete, or share bills.

Production: [electricity-bill-splitter-phi.vercel.app](https://electricity-bill-splitter-phi.vercel.app/)

## Features

- Public dashboard with latest totals, bill history, usage charts, and spending
  charts.
- Public breakdown page for every saved bill.
- Three-floor proportional allocation using submeter consumption.
- Exact integer-paise calculations with deterministic rounding.
- Previous readings suggested from the immediately preceding billing period.
- GitHub OAuth protection for the single administrator.
- Create, edit, and delete workflows with server-side authorization and
  validation.
- Native mobile sharing with an optional local bill photo and a copy-message
  fallback.
- System-aware light and dark themes.

Bill photos selected during sharing remain on the device. They are never
uploaded to the application, Neon, or Vercel.

## Technology

- Next.js 16 App Router and React 19
- TypeScript and Tailwind CSS
- shadcn/ui Base UI components
- Auth.js with GitHub OAuth and JWT sessions
- Drizzle ORM and Drizzle Kit
- Neon PostgreSQL
- Recharts
- Vercel

## Routes

| Route                     | Access        | Purpose                                      |
| ------------------------- | ------------- | -------------------------------------------- |
| `/`                       | Public        | Family dashboard and bill history            |
| `/bills/[id]`             | Public        | Read-only bill and floor breakdown           |
| `/admin/sign-in`          | Public        | Administrator GitHub sign-in                 |
| `/admin/bills`            | Administrator | Manage saved bills                           |
| `/admin/bills/new`        | Administrator | Add a bill                                   |
| `/admin/bills/[id]/edit`  | Administrator | Edit a bill                                  |
| `/admin/bills/[id]/share` | Administrator | Share a summary with an optional local photo |

## Local setup

### Prerequisites

- Node.js 20.9 or newer
- pnpm 12
- A Neon PostgreSQL database
- A GitHub OAuth application

### Install and configure

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Create `.env.local` in the project root:

   ```dotenv
   DATABASE_URL="postgresql://..."
   AUTH_SECRET="replace-with-a-long-random-secret"
   AUTH_GITHUB_ID="your-github-oauth-client-id"
   AUTH_GITHUB_SECRET="your-github-oauth-client-secret"
   ADMIN_GITHUB_ID="your-immutable-numeric-github-user-id"
   ```

   These variables are server-only. Do not rename them with a `NEXT_PUBLIC_`
   prefix and never commit `.env.local`.

3. Configure the GitHub OAuth application for local development:

   ```text
   Homepage URL: http://localhost:3000
   Authorization callback URL: http://localhost:3000/api/auth/callback/github
   ```

   `ADMIN_GITHUB_ID` is the approved account's numeric GitHub ID, not its
   username. The authentication callback rejects every other GitHub account.

4. Apply the committed migrations to the configured database:

   ```bash
   pnpm exec drizzle-kit migrate
   ```

5. Start the development server:

   ```bash
   pnpm dev
   ```

6. Open [http://localhost:3000](http://localhost:3000).

## Database workflow

The Drizzle schema is defined in `src/db/schema.ts`. `drizzle.config.ts` reads
`DATABASE_URL` from the process environment first and falls back to
`.env.local`. Migration files are committed under `drizzle/`.

After changing the schema:

1. Generate a named migration:

   ```bash
   pnpm exec drizzle-kit generate --name describe_the_change
   ```

2. Review the generated `migration.sql` and `snapshot.json` files.

3. Apply the migration:

   ```bash
   pnpm exec drizzle-kit migrate
   ```

Do not edit Drizzle snapshot files manually. Use `generate` and commit the
schema change together with its migration folder.

## Billing rules

- Bills cover fixed two-month periods: Jan–Feb, Mar–Apr, May–Jun, Jul–Aug,
  Sep–Oct, and Nov–Dec.
- Each floor's units are `current reading - previous reading`.
- The total bill is divided using the sum of the three submeter consumptions,
  even when that total differs from the utility meter's billed units.
- Money is stored and calculated as integer paise.
- Any leftover paise are assigned by largest fractional remainder, using floor
  order as the deterministic tie-breaker.
- All calculations are repeated on the server before persistence.

## Verification

Run these checks before committing or deploying:

```bash
pnpm exec prettier --check .
pnpm lint
pnpm build
```

There is currently no automated test runner. Billing changes should be checked
against the known ₹4,342.25 / 780-unit example and the invalid, zero-usage, and
rounding cases documented in `AGENTS.md`.

## Deploying to Vercel

1. Import the repository into Vercel.
2. Add all five variables from `.env.local` to the Vercel project environment.
3. Keep `DATABASE_URL` and every authentication variable server-only.
4. Set the production GitHub OAuth callback URL to:

   ```text
   https://your-domain.example/api/auth/callback/github
   ```

5. Deploy and verify the public dashboard, administrator sign-in, database
   reads and writes, theme switching, and mobile sharing.

Use separate GitHub OAuth applications for local and production environments
when both callback URLs need to remain active at the same time.

## Privacy and access

- Public pages expose only billing periods, amounts, floor readings, usage, and
  calculated allocations.
- Public pages never expose original utility photos, consumer numbers, meter
  numbers, addresses, or QR codes.
- Administrator pages require the approved GitHub account.
- Every database write checks authorization on the server.
- Sharing uses the browser's native share sheet. An optional photo exists only
  in temporary browser memory until it is handed to the selected share target.
