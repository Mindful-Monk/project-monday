# Production readiness

The identified source-code blockers are fixed and local verification passes.
Production deployment and live integrations have not been verified or changed.

## Changes

- Closed the obsolete public S3 upload endpoint and unused legacy generation/save
  routes with HTTP 410. Current uploads use the authenticated uploads API.
- Restricted image downloads to HTTPS on the configured CloudFront hostname and
  YouTube thumbnail hosts. Redirects are rejected; downloads have a 15-second
  timeout, a 20 MB streamed limit, supported image types, sanitized filenames,
  and private caching.
- Validated generation/edit request schemas, bounded streamed JSON bodies, and
  checked inline image formats, byte sizes, and pixel limits before admitting jobs.
- Reserved credits and job slots together in MongoDB transactions. Completion
  settles a reservation once; terminal failures refund eligible reserved credits
  once. Subscription renewal/expiry prevents refunds from restoring an old pool.
  Stale-job recovery rechecks the timeout inside the transaction.
- Updated generation, editing, and legacy enhancement workers to use the shared
  reservation lifecycle. Title/keyword usage and style purchases also use current
  balances inside transactions.
- Made payment grants and their processed flags transactional. Duplicate Cashfree
  and Dodo notifications cannot grant the same order twice; older Dodo renewal
  periods for an already processed receipt are ignored.
- Bound checkout identity to the authenticated account, validated product IDs,
  encoded Dodo checkout parameters, and serialized Cashfree request JSON safely.
  Cashfree grants use the stored order amount/credits and server product catalog.
  Dodo grants check receipt ownership; top-ups also check the stored product.
- Restricted subscription maintenance to authenticated superusers with an origin
  check. Subscription plan changes also validate origin and product IDs.
- Removed eager Cashfree initialization/top-level await, migrated middleware to
  `src/proxy.ts`, selected the verified webpack production build, and replaced the
  obsolete `next lint` script with `npm run typecheck`.
- Database connection errors now propagate instead of continuing after failure.
- The displayed thumbnail price and API price now share one calculation, including
  uploaded style examples and the automatic reference used for a YouTube link.
- Titles, keywords, free-usage labels, and limit reporting now share one validated
  daily-limit configuration and UTC reset calculation. Responses are validated
  before a successful tool request consumes its allowance or a credit.
- User-correctable restrictions show specific instructions in the workspace and
  keyword/title tools. Provider safety refusals retain their reason across Inngest
  serialization; they are not retried with another image provider. Failed image
  jobs return eligible reserved credits once.
- Error reporting is deterministic and never calls a paid model. Provider quota
  and credential issues are shown as service failures; lost submission responses
  tell users to check their library before sending another request.
- Missing reference/face images fail the request rather than silently generating
  an image without the requested input. Plan/reference limits and unsupported V3
  inputs are rejected before reserving generation credits.

## Verification completed

- `npm run build`: passed, including TypeScript, 72 static pages, and postbuild.
- `npm run typecheck`: passed; the final build also typechecked the final source.
- 44 isolated checks passed using mocked database/storage/provider dependencies:
  concurrent reservations, plan limits, rollback, settlement/refunds, worker
  failures/replays, subscription pool replacement, signed duplicate payment
  notifications, checkout identity, bounded requests/images/downloads, and lazy
  Cashfree initialization. Expanded checks cover all model prices and attachments,
  midnight UTC resets, concurrent shared tool usage, malformed/refused responses,
  event/upload failure refunds, plan rejections, missing input images, polling
  messages, actual Inngest error serialization/replay, and real Mongoose document
  hydration across model hot reload.
- 19 HTTP smoke checks passed against the locally started production build:
  homepage, protected-page redirects, unauthenticated API rejection, retired
  endpoints, blocked unsafe download URLs, tool authentication, and public limits. The local server was stopped.
- `git diff --check` passed. Package/lockfile dependency declarations agree.

No paid image calls, live checkout orders, storage writes, or real database writes
were made. Isolated checks live in `/tmp/neamx-production-fixes/checks.cjs`; final logs are in
`/tmp/neamx-credit-review/`. Deleted repository test scripts were not restored. Transaction mocks serialize test operations and
do not replace real MongoDB concurrency/integration testing.

## Hot-reload billing correction

A real Mongoose reproduction found that adding fields with `schema.add()` to an
already compiled model did not install document property getters. The database
could contain `billingState: reserved` while `job.billingState` was undefined,
causing worker checkpoints to treat a reserved job as legacy and reserve again.
Cached Job and User models now call `recompileSchema()` after their schema paths
are ensured. This also repairs models whose paths were already added by an earlier
hot reload, and exposes subscription-pool revisions correctly for refunds.

Three additional checks use actual Mongoose model compilation/hydration, with
isolated storage operations, to verify reserved jobs are not charged again.
Earlier plain-object database mocks did not cover this behavior. No historical
customer balances have been adjusted; any overcharge needs account/job-specific
reconciliation rather than a blanket refund. A further pricing/lifecycle matrix
starts at 8 credits and confirms V4 Mini ends at 7 for a plain request or 6 with
face/reference/style input, while each worker checkpoint leaves the reserved
balance unchanged. V4 and V3 are covered by the same matrix.

## Accounting behavior

| Action | Credits / usage |
| --- | --- |
| V3 thumbnail | 3; 4 with face photos |
| V4 thumbnail | 3; 4 with faces, style examples/style selection, or references |
| V4 Mini thumbnail | 1; 2 with faces, style examples/style selection, or references |
| YouTube-link thumbnail | Includes the source thumbnail as a reference in the displayed price |
| Image edit | 1 |
| Title batch / keyword search | Shared configured daily allowance, then 1 credit per successful request |
| Save a style | 5 purchased credits |

Thumbnail generation has no new free allowance. Title/keyword free usage is the
existing shared allowance, configured by `DAILY_IMAGE_EDIT_LIMIT`; all endpoints
now use the same fallback of 2 if that setting is absent or invalid. The configured
local value was preserved. That allowance resets at midnight UTC.

Image jobs reserve subscription credits first, then purchased credits. Validation
or plan rejection before admission does not change the balance. Completion does
not deduct again. A terminal failure releases the eligible reservation once; an
expired/replaced subscription pool is not restored by a later failure. Titles and
keywords consume usage/credits only after a usable, validated result; failed or
malformed provider responses do not consume either.

A safety-blocked thumbnail now reports: “This request was blocked by the image
safety filter. Change your prompt or reference images, then try again.” It remains
a warning through worker replay, polling, and reopening saved project failures.

## Deployment gates

1. Confirm MongoDB Atlas, a replica set, or a sharded cluster. The new billing
   transactions do not support standalone MongoDB. Verify transaction commit,
   rollback, and simultaneous requests in staging before release.
2. Stop new job submissions and drain existing Inngest runs before changing billing
   versions. Deploy the application and synchronize all three workers together,
   then resume submissions. Older runs can have cached credit-deduction steps;
   avoid mixing old workers with the new reservation-producing application.
   Rollback likewise requires draining/reconciling reservations first.
3. Confirm remote environment variables and allowed origins: database, NextAuth
   secret/URL and OAuth callbacks, AWS/S3/CloudFront, image providers, Inngest
   event/signing keys, Cashfree, and Dodo webhook secrets. `CLOUDFRONT_DOMAIN`
   must contain the hostname only, without a scheme or path.
4. In staging, exercise sign-in, project save/reopen, uploads/personas, generation
   and editing success/failure, simultaneous jobs, refund after renewal, hosted
   checkout, duplicate webhooks, downloads, and subscription expiry.
5. Review/include the existing untracked application files and assets in the
   release commit. No commit, push, function synchronization, or deployment has
   been performed here.

The only remaining local build warning is Node's dependency/toolchain
`module.register()` deprecation. Cashfree top-level-await and middleware-convention
warnings are resolved. No dependencies were added, removed, or upgraded.
