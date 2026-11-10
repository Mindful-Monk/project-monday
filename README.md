# NeamX

AI thumbnail creation and editing, saved projects, upload/persona libraries,
styles, title/keyword tools, community feedback, and subscription billing.

The `/image` model list is maintained manually in `src/config/image-models.json`.
Add, remove, reorder, or disable models and set their names, app credit prices,
aspect ratios, attachment limits, and output settings in that one file. Use
`qualityCredits`, `resolutionCredits`, or `resolutionQualityCredits` to set prices
for quality, resolution, or their combinations; the picker,
balance checks, and server billing use the selected tier. See
[src/config/README.md](src/config/README.md) for the field guide. No OpenRouter
model discovery or pricing synchronization runs automatically. Setting `credits`
to `0` marks a model Free and deducts no app credits; provider billing remains
separate. The server and worker validate every request against this allowlist
and reject changed credit quotes before generation.

It requires `OPENROUTER_API_KEY` and the
existing MongoDB, S3/CloudFront, and Inngest setup. Sync the registered
`generate-standalone-image` Inngest function when deploying. Failed jobs refund
their credit reservation. `/image` uses the thumbnail workspace, including
saved projects, regeneration, prompt reuse, uploads, and the same image editor.
Image projects reopen on `/image`; thumbnail projects reopen on `/thumbnail`.

Credits support two decimal places throughout pricing, balance checks, grants,
reservations, and refunds. Integer hundredths prevent cumulative rounding errors.
Existing balances retain their value and acquire unit fields on their next balance
write. See [credit accounting and deployment notes](docs/credits.md). Run
`npm run test:credits` for the isolated billing regression suite.

## Local development

Use Node.js 20.9 or later and the committed npm lockfile:

```sh
npm ci
npm run dev
```

The development server uses webpack and normally runs at
[localhost:3000](http://localhost:3000). Configure a private `.env` before running
the application. Never commit environment files or service-account credentials.

Required services depend on the feature being exercised: MongoDB, NextAuth OAuth
providers, AWS S3/CloudFront, AI providers, Inngest, and Cashfree/Dodo Payments.
`NEXT_PUBLIC_API_URL` must match the application's origin for protected project
and upload mutations. `CLOUDFRONT_DOMAIN` is a hostname without a scheme or path.

## Subscription maintenance

Set a private `CRON_SECRET` in the deployed server environment. Generate a random
value, for example with `openssl rand -hex 32`, and keep it out of client code.
Configure the subscription cron job with:

- URL: `https://neamx.com/api/updateSubscription`
- Method: `POST`
- Header: `Authorization: Bearer <CRON_SECRET>` (replace the placeholder with the
  same secret configured on the server)
- Body: empty

Scheduled requests do not need a login cookie or an Origin header. Missing or
incorrect credentials return `403`; an update failure returns `500` so the
scheduler can report it. Existing superuser requests without an Authorization
header still require their session and matching application origin. Deploy the
route change and server environment setting before retrying the cron job.

## Verification and production

```sh
npm run typecheck
npm run build
npm run start
```

The production build includes TypeScript checking and sitemap generation.
There is currently no configured lint or repository test command. Building does
not verify live OAuth, storage, AI, payment, or worker integrations.

Before deploying, follow the integration checks and billing deployment gates in
[production readiness](docs/production-readiness.md). Credit reservations and
payment settlement require MongoDB transactions on a replica set or sharded
cluster. Keep application and Inngest worker versions coordinated.

## Source map

- `src/app`: App Router pages and API routes; privileged operations authorize on
  the server.
- `src/proxy.ts`: protected-page redirects and legacy dashboard routing.
- `src/components`, `src/hooks`, `src/context`: interface, reusable client logic,
  authentication, notifications, and job tracking.
- `src/lib`: validation, project/upload services, billing helpers, and AI/storage
  integrations. Request body and gallery validation are shared utilities.
- `src/models`, `src/dbConnect`: Mongoose models and shared connection handling.
- `src/inngest`: asynchronous generation, editing, and enhancement workers.
- `src/jobs`: subscription maintenance.

The approved dependency updates removed all critical audit findings. Seven
upstream package findings remain; see the [latest review](docs/security-review.md).

See [optimization notes](docs/optimization.md) for the latest changes, verification,
and compatibility boundaries, and [cleanup history](docs/project-cleanup.md) for
previous removals. Project-specific working rules are in [RULES.md](RULES.md).
