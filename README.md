# NeamX

AI thumbnail creation and editing, saved projects, upload/persona libraries,
styles, title/keyword tools, community feedback, and subscription billing.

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
