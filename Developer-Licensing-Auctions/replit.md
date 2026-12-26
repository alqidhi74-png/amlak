# إعمار — بوابة الشركات

بوابة شركات التطوير العقاري لاستلام ملفات طلبات التراخيص ومرفقاتها بشكل خاص، مع إيصالات متابعة داخلية فقط، دون ربط حكومي.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server through its managed workflow
- `pnpm --filter @workspace/tatwir run dev` — the deployable web portal (root preview)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL`; managed Clerk auth keys; App Storage configuration. Never print secret values.

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/tatwir/` — real web app; see `OPERATIONS.md` for company-account provisioning and checks
- `artifacts/mockup-sandbox/` — approved interactive mockups; preserve them and existing HTML exports
- `artifacts/api-server/src/routes/tatwir.ts` — protected intake API
- `lib/api-spec/openapi.yaml` — API source of truth; regenerate clients after changes
- `lib/db/src/schema/tatwir.ts` — development schema, applied to main development database after merge

## Architecture decisions

- The prototype sign-in accepts a valid email or phone number plus a password without server-side credential verification. Persist only a boolean demo-session marker so refresh does not sign the user out; never store the entered email, phone, or password in browser storage. Explicit sign-out clears the marker. This demo session does not grant server-side account access.
- Account creation is also simulated: do not call Clerk or the account-registration API from the registration screen. Keep entered account details in memory only; do not persist email, phone, civil ID, commercial register, password, or card details in browser storage.
- Company membership is assigned only by a trusted operator after independently checking authorization. Never auto-join by email domain or a company name supplied by the user.
- Legacy Clerk accounts are not automatically migrated. Keep their existing company/application data intact; a trusted operator must reassign company membership after the new account has verified its email.
- Registration checkout is simulated. Visa fields accept a 12-digit number, MM/YY expiry, and 3-digit CVV only in browser memory; never send or persist these fields or call a payment gateway. The result must not create a paid invoice or activate a subscription.
- Only a genuine server-issued session with trusted company assignment can access protected company data or uploads; the demo session is client-side only.
- All receipt statuses are internal. There is no authorized government integration; never describe a received file as an issued license or official review.
- Private upload staging is validated server-side and copied to a separate private path to prevent signed-PUT replay from modifying validated content.

## Product

Arabic RTL company portal with service requirements, reference terms, explicit platform intake consent, private PDF/JPEG/PNG attachments, persistent request receipts, and company-scoped tracking/downloads.

For «ترخيص ممارسة تطوير عقاري», require only the municipal activity license as an uploaded attachment; commercial-register activity and financial solvency remain eligibility conditions, not required uploads.

The local advertising-permit journey (`advertising`) uses linked temporary company/project fixtures until an API is connected. Filter projects by selected company and require an approved development license, building permit, and open escrow account. Leave the six phase-specific unit-count inputs blank; require each entered nonnegative integer to exactly match the selected phase's licensed count. Require one marketing-design PDF, and keep the five-step form, review, two-day decision time, 200 OMR fee, three-month permit validity, and per-project permit rule specific to this service.

The local property-display permit (`local-display`) is a separate service from the advertising permit. Keep its six-step organizer/project/phase/unit/related-data/PDF flow, with temporary company-linked project fixtures requiring project registration, an approved real-estate development project license, and an open escrow account for the project or phase. The developer's or broker's activity license must remain valid. Do not require a building permit for this service. It costs 500 OMR, takes two days, is valid for three months, and applies separately to each project. Keep the marketing-advertisement PDF as its only attachment; payment and the resulting internal request status remain simulated and are not government-issued approval.

## User preferences

Keep the approved navy/gold إعمار identity and phone-sized presentation with internal scrolling, including on desktop. Do not replace the interactive design artifact or HTML prototype.

## Gotchas

- Development and production account databases are separate. Use the trusted operator CLI in the intended environment; never copy development identity IDs to production.
- Do not add startup or deployment-build DDL. Development schema is applied through Drizzle; production schema is managed separately by the platform.
- Empty-body completion POST still requires `Content-Type: application/json`.
- Signature/type checks are not malware scanning or legal document verification. Retention cleanup and malware scanning are not implemented.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
