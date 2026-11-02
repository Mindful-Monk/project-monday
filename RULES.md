# AI Agent Rules

- Read this file, applicable project instructions, and nearby code before making changes. Reuse existing patterns and dependencies.
- Check `git status` and relevant diffs first. Preserve all existing and untracked work; never discard or overwrite unrelated changes.
- Make the smallest focused change that satisfies the request. Avoid unrelated refactors and generated-file changes.
- This project uses Next.js App Router, React, strict TypeScript, MongoDB/Mongoose, NextAuth, Inngest, AI providers, S3 storage, and Cashfree/Dodo Payments. Inspect existing implementations before changing these flows.
- Keep secrets and privileged operations on the server. Never expose credentials, private data, or sensitive logs.
- Treat all user input, uploads, provider responses, and external content as untrusted. Validate data on the server.
- Authenticate and authorize every protected API operation. Check resource ownership; middleware and client-side checks are not sufficient.
- Preserve job ownership, payment verification, credit balances, and webhook idempotency.
- Validate uploads and remote URLs. Use generated storage keys and verify ownership before accessing files.
- Do not add, remove, or upgrade dependencies without explicit approval.
- Do not run destructive database operations, migrations, deployments, or production actions without explicit authorization.
- Preserve existing routes, response formats, data compatibility, UI patterns, and accessibility unless the task requires a change.
- Inspect available scripts and run relevant safe checks when appropriate. Report accurately what was and was not checked.
- Ask when a choice could materially affect security, user data, billing, or compatibility. Otherwise, make a low-risk assumption and proceed.