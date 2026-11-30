<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Electricity Bill Splitter

## Product contract

- This is a personal electricity-bill tool for one administrator and a joint family living across three floors.
- Bills cover two-month periods (Jan-Feb, Mar-Apr, and so on).
- The public dashboard and individual bill pages are read-only and may be shared with family members.
- Only the administrator may create, edit, or delete bills. Do not add public registration or family-member accounts.
- Never expose original bill photos, consumer numbers, meter numbers, addresses, or QR codes on public pages.
- There are exactly three submeters/floors in the initial product.
- A floor's consumption is `currentReading - previousReading`.
- Split the entire final bill proportionally by the three floors' submeter consumption.
- Store and calculate money as integer paise. Allocations must always sum exactly to the bill total; distribute leftover paise by largest fractional remainder, with floor order as the deterministic tie-breaker.
- The sum of submeter units is the allocation basis even if it differs from the main meter's billed units.

## Access model and routes

- `/` is the public, read-only family dashboard.
- `/bills/[id]` is a public, read-only bill breakdown.
- `/admin/*` is private and requires the single administrator session. `/admin/bills/new` currently enforces this with a page-level `auth()` check inside its request-time Suspense boundary; `/admin/sign-in` remains public by design.
- `/admin/bills` is the protected administrator index. It lists saved bills and links to the Add Bill page, each public breakdown, and each protected edit page. Each row also includes an authenticated deletion flow with confirmation.
- `/admin/bills/[id]/share` is a protected, read-only sharing workflow. It prepares the period total, three floor allocations, and public bill link for the native device share sheet. The administrator may optionally select one local bill image; the image must remain in browser memory and must never be uploaded, persisted, logged, or exposed on a public route.
- Authorization must be checked inside every write operation; hiding admin UI is not authorization.

## Technical direction

- Project Drizzle agent tooling: use `.agents/skills/drizzle/SKILL.md` and the project-scoped Drizzle Kit MCP entry in `.codex/config.toml`. The MCP working directory is absolute; update it if the checkout moves.
- Global CSS hides native number-input arrows; use numeric inputs for whole-number fields to retain keyboard and validation behavior.
- Before choosing a UI component, check the current official docs at https://ui.shadcn.com/ for the Base UI variant configured in this project. Prefer suitable shadcn/ui components, check what is already in `src/components/ui`, and tell the user which missing components the current step needs and why.
- Next.js App Router, React, strict TypeScript, Tailwind CSS, and shadcn/ui.
- Auth.js uses GitHub OAuth with stateless JWT sessions and no auth database tables. `src/auth.ts` authorizes only the GitHub account whose immutable numeric ID matches the server-only `ADMIN_GITHUB_ID`, and declares `/admin/sign-in` as the custom sign-in page. `src/app/api/auth/[...nextauth]/route.ts` exposes the Auth.js GET and POST handlers. The sign-in page starts GitHub OAuth and redirects successful login to `/admin/bills`. Environment variables are configured locally. Protected page components call `await io()` before `auth()` so Auth.js cryptography only runs at request time behind Suspense; they then redirect missing sessions to sign-in. Every write operation must still repeat authorization internally.
- Use Server Components by default. Add narrow Client Component boundaries only for browser APIs or interactivity.
- Use native `fetch`, Server Actions for mutations, Zod for validation, React Hook Form for interactive forms, Drizzle ORM, and PostgreSQL (planned hosting: Neon). Zod 4 is installed; `save-bill-schema.ts` converts raw form strings to trusted paise/readings before persistence.
- Use Recharts for historical charts only after database-backed dashboard queries exist.
- Use `next-themes` with the existing class-based dark theme. The initial preference follows the system; the shared layout toggle lets a visitor explicitly switch light/dark and persists that choice.
- `next-themes` 0.4.6 emits a known false-positive React 19 development warning about rendering its no-flash script on the client. `ThemeProvider` filters only that exact warning in development until the upstream package ships a compatible release; do not broaden the filter or hide other console errors.
- Prefer pure domain functions under `src/lib/billing` and keep them independent of React, Next.js, and the database.
- Do not add Axios, Redux, React Router, Formik, Yup, Prisma, a separate Express API, or WhatsApp Cloud API unless the product requirements materially change.

## Domain conventions

- `totalAmountPaise` is a positive safe integer. A floor's `allocatedAmountPaise` is a non-negative safe integer and can be zero.
- Meter readings and consumed units are non-negative safe integers.
- A current reading cannot be lower than its previous reading.
- A calculation requires exactly one reading for floors 1, 2, and 3, and total consumption must be greater than zero.
- Convert user-entered rupees to paise at the input boundary. Never perform allocation with floating-point rupee values.
- Use `BigInt(...)` constructors rather than BigInt literal syntax because the project currently targets ES2017.
- Recalculate allocations on the server before persistence; never trust totals calculated by the browser.

## Planned persistence

- `bills`: billing period, total amount in paise, optional notes, and timestamps.
- `floor_readings`: bill reference, floor number, previous/current readings, consumed units, and allocated amount in paise.
- Save a bill and all three readings in one database transaction.
- Use the closing readings from the immediately preceding two-month period as opening suggestions. A missing period leaves readings available for manual entry.

## Verification expectations

- Read the relevant installed Next.js documentation before changing Next.js APIs or conventions.
- Run formatting, lint, domain tests, and a production build in proportion to the change.
- Keep testing proportional to this personal app. Automated tests are optional and should focus only on the billing calculation if added later.
- No test runner is installed. Before persistence, verify the known ₹4,342.25 / 780-unit example plus invalid and rounding edge cases; do not claim automated tests pass.

## Current implementation status

- The preview heading includes the billing period and year captured on submit, including backdated selections.

- `BillForm` receives the selected month and year as props and mounts `BillingPeriodField` above the amount. It accepts an optional floor-to-reading map and passes each suggested previous reading to the matching `FloorReadingFields`. Changing the period, or leaving a changed valid year field, replaces the route's `period` and `year` search parameters inside a transition. The Server Component validates those untrusted URL values, calls `await io()` inside its existing `Suspense` boundary before reading the current time, queries the immediately preceding period, and streams updated suggestions back into keyed floor fields. On a URL without valid selections, it defaults to the current Asia/Kolkata period. Period defaults and suggested readings remain editable.

- The Add Bill preview starts with `previewBill` in `src/features/bills/preview-bill.ts`. It accepts rupee text and numeric readings.
- `/admin/bills/new` renders the database-backed form. A local Edge browser check verified the ₹4,342.25 sample shares, equal-use rounding of ₹1, decreasing readings, and zero total usage. The page is protected by the administrator session.

- Project foundation, Tailwind/shadcn styling, Prettier Tailwind sorting, and system-only `next-themes` configuration exist.
- Application branding uses the Next.js metadata file conventions: `src/app/icon.svg` for modern browser icons, a multi-size `src/app/favicon.ico` fallback, and `src/app/apple-icon.png` for Apple home screens. `src/app/manifest.ts` defines the installable app identity and references 192px, 512px, and maskable 512px PNG icons under `public/icons`. The root `viewport` export sets the matching `#1447e6` browser and installed-window theme color. The unused `create-next-app` SVG assets have been removed from `public`.
- `next-auth` 5.0.0-beta.32 is installed. `src/auth.ts` exports `auth`, `handlers`, `signIn`, and `signOut`, configures GitHub as the only provider, uses JWT sessions, and denies sign-in unless the provider profile ID matches `ADMIN_GITHUB_ID`. The catch-all `/api/auth/[...nextauth]` Route Handler delegates GET and POST requests to Auth.js. `/admin/sign-in` uses an existing shadcn Button in a Server Component form to start GitHub login. The user verified the GitHub login flow. `/admin/bills/new` now performs a page-level session check behind Suspense before querying previous readings.
- `src/lib/billing` contains the dependency-free calculation and money boundary utilities.
- The Add Bill form uses React Hook Form with the shared Zod schema. Native inputs register through form context; the Base UI period Select uses `Controller` as recommended by current shadcn docs. Preview validates client-side and recalculates in memory. Save validates client-side, disables both actions while pending, then invokes `saveBill` through `useActionState`. The Server Action rechecks the administrator session, validates again, recalculates allocations, and inserts one bill plus all three floor rows in a single Drizzle transaction. Duplicate billing periods return a specific error. The user verified a successful save through the full authenticated browser flow.
- `/bills/[id]` is a public, read-only bill statement. Its request-time Server Component loads the bill behind Suspense and returns a 404 for invalid or missing IDs. `getBillById` selects only the shareable billing period, total, and three floor reading/allocation fields; notes and private utility identifiers are not selected. The page uses the shadcn Table component and exposes no write controls.
- `/` is now the public, read-only family dashboard. `getBillHistory` groups the three floor rows for every bill, calculates total submeter units in PostgreSQL, and orders periods newest first. The page highlights the latest bill, lists all periods in a responsive shadcn Table, links each row to `/bills/[id]`, and provides a useful empty state. It performs its Neon read at request time behind Suspense and has no admin controls.
- The root layout renders `SiteHeader` and a quiet footer on every public and admin route. The header provides semantic Dashboard and Admin links plus a hydration-safe `ThemeToggle`; visitors without the administrator session are still redirected from Admin to `/admin/sign-in`. Add/Edit pages retain contextual Manage bills links, while redundant route-level Dashboard/Admin buttons were removed.
- Root route-state files provide consistent recovery UI: `loading.tsx` announces streamed navigation, `error.tsx` is a Client Component that logs the unexpected value and uses Next.js 16's stable `retry()` callback, and `not-found.tsx` handles both explicit `notFound()` calls and unmatched URLs without revealing private details. The error and not-found screens link back to safe navigation targets.
- A full UI audit follows the installed `frontend-design`, `web-design-guidelines`, and Vercel React guidance. The visual direction is a restrained household utility ledger: Inter typography, blue/indigo data accents, balanced headings, tabular numerals, one purposeful data surface per section, and no decorative gradients or card grid. Shared controls now use larger touch targets and explicit transition properties; inputs/selects are 40px high; tables use readable spacing; narrow headers stack; forms use autocomplete-safe fields and a structured preview; root metadata and keyboard skip navigation are configured. Preserve this design system in future screens.
- The dashboard includes a client-only Recharts bar chart through the shadcn Chart component. The Server Component converts the existing bill summaries into oldest-to-newest period/unit points and passes only that small serializable array to `UsageHistoryChart`. The chart shows total submeter consumption per two-month period and leaves exact rupee totals in the history table.
- The public dashboard also includes `AmountHistoryChart`, using the same oldest-to-newest history array and no additional database query. Amounts stay as integer paise across the Server/Client boundary; the chart formats them as rupees only for its axis and tooltip.
- `UsageHistoryChart` gives its responsive Recharts container an explicit `h-64`; do not replace this with only `min-height`, because percentage-height measurement may collapse and hide the bars. Do not pass a conflicting `aspect-auto` override to `ChartContainer`, whose default includes `aspect-video`, because the class merger can resolve that conflict differently between server and client hydration. Individual bars are capped at 72px so a one-period history remains readable.
- `/admin/bills` reuses the public-safe `getBillHistory` summary query after checking `auth()` inside its request-time Suspense boundary. `BillActions` keeps the four visible semantic controls on desktop and replaces them below the `md` breakpoint with one 40px Base UI Dropdown Menu trigger. Its View, Share, and Edit items remain links; Delete is separated, styled as destructive, and opens the existing authenticated confirmation dialog. The table's built-in horizontal scroll remains available for unusually narrow viewports.
- All protected page components place `await io()` before `auth()`. Auth.js can call `crypto.getRandomValues()` while decoding or managing the session, so authentication must not begin during prerendering. Moving this boundary ahead of authentication fixes Next.js 16's `blocking-prerender-crypto` error on `/admin/bills`, `/admin/bills/new`, and `/admin/bills/[id]/edit`.
- The admin management header links to the Add Bill page and includes an Auth.js sign-out form; the shared site header provides public-dashboard navigation. `AdminSignOutButton` calls the server-side `signOut` helper and redirects to `/`. Successful GitHub sign-in now lands on `/admin/bills` rather than directly on the creation form.
- After a successful create transaction, `saveBill` calls `redirect("/admin/bills")` outside its database `try/catch`. The Add Bill heading includes a semantic, button-styled link back to the management index. Failed validation, duplicate periods, and database failures still remain on the form with their error message.
- `/admin/bills/[id]/edit` authenticates before loading the saved bill, returns 404 for invalid/missing/incomplete bills, and prefills the shared `BillForm`. `updateBill` repeats authentication and validation, recalculates allocations, updates `bills.updatedAt`, replaces all three floor rows in one transaction, handles duplicate periods, and redirects to `/admin/bills` only after commit. Editing a period does not fetch previous-reading suggestions automatically; the saved readings stay editable.
- `DeleteBillDialog` is a narrow, controlled Client Component using the Base UI shadcn Alert Dialog. It renders only the confirmation content; `BillActions` supplies the single responsive trigger so a second Delete button cannot leak into the table. The dialog names the billing period and explains that deletion is irreversible. `deleteBill` repeats authentication, validates the integer ID, deletes only the selected `bills` row, and redirects after success. PostgreSQL removes the three linked `floor_readings` rows atomically through the existing `onDelete: "cascade"` foreign key. Errors keep the dialog open with a message.
- The admin bill table includes a Share link for each period. The protected share page reuses the public-safe bill query after checking `auth()`, formats the family message on the server, and passes only display labels and the public path to `ShareBill`. The Client Component supports text-only sharing, optional single-image sharing through the Web Share API, a local-only image preview, and a copy-message fallback. Unsupported file sharing must keep text sharing available and tell the administrator to attach the photo manually in WhatsApp. After the native share promise completes, the component clears its temporary file and preview state and navigates back to `/admin/bills`; canceling keeps the selection and page intact. This never deletes the original image from the device. No WhatsApp API or image storage is used.
- The production build passes after the billing foundation was added.
- The user confirmed both tables in Neon. Server-side code can import `db` from `@/db`; it uses the Neon serverless driver for transactions and reads `DATABASE_URL` from the server environment. `getPreviousReadings(year, startMonth)` returns the preceding period's closing readings in floor order. The protected Add Bill page queries and displays suggestions both initially and after the period or year changes. Missing preceding-period rows leave the inputs empty. This uses URL-driven Server Component reads instead of an unauthenticated read action. Production is deployed on Vercel with GitHub OAuth working. The project README now documents features, routes, local environment setup, GitHub OAuth, the file-based Drizzle migration workflow, verification, deployment, and privacy. Next lesson: manually review all navigation and themes at mobile and desktop widths, then verify text-only and photo sharing from the production mobile site into WhatsApp.
- Keep `DATABASE_URL` server-side. Drizzle Kit uses the process environment first and falls back to `.env.local` for development. At deployment, configure the unprefixed variable in Vercel project settings.

## Maintenance rule

Proceed one application function in one source file per learning step. Explain what it does and why using a concrete billing example.

When a dependency or registry component is missing, tell the user what to install and wait for them to install it themselves.

Update this file with every implementation change. Keep the product contract, architectural decisions, verification state, current implementation status, and next milestone accurate for the next AI agent.
