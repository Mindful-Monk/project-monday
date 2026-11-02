# Project cleanup

Audited the current source import graph, Next.js entry points, test references,
public asset references, dynamic asset paths, and standalone scheduled jobs.

Removed 72 unused source files, 17 unused public assets,
16 generated/OS files, and 21 stale cache files
(approximately 567.8 MiB total). Removed the unused imports pointing to deleted modules.

The existing routes, payment handlers, queued-job handlers, credentials, deployment
configuration, dependencies, tests, and separate `communication-practice` project
were preserved. The active development server's `.next/dev` output and cache were
also preserved. Public preset-style images were retained because saved database
records may reference them; the noise texture and runtime watermark remain in use.
`GenerationErrorDisplay.tsx` was retained during the initial audit for a regression test; it was subsequently removed with the test scripts at the user’s request.

Validation: TypeScript passed, and the follow-up source scan found no unresolved
local imports. All 184 existing tests ran before and after cleanup: 183 passed,
and the same pre-existing inline-preview copy assertion failed in
`tests/upgrade-flow.test.cjs` (the test expects “Illustrative preview,” which the
current component no longer renders). No tests were removed or weakened.
A production build was not run.

## Temporary recovery archive

Deleted source/assets and the original versions of edited files are backed up at:

`/tmp/neamx-project-cleanup/recovery-20261101-230802/removed-files-and-edited-originals.tar.gz`

The archive's file contents were verified against SHA-256 checksums before deletion.
The full manifest, import audit, and before/after validation logs are in
`/tmp/neamx-project-cleanup/`. Rebuildable Next.js caches were not archived.

## Removed source files

- `src/app/customElements/BuyCreditsButton.tsx`
- `src/app/customElements/LockBadge.tsx`
- `src/app/customElements/SubscriptionBadge.tsx`
- `src/app/feedback1/_page.tsx`
- `src/components/ActiveJobIndicator.tsx`
- `src/components/AnnouncementBar.tsx`
- `src/components/CTA.tsx`
- `src/components/CountdownTimer.tsx`
- `src/components/DarkModeBtn.tsx`
- `src/components/EditThumbnail.tsx`
- `src/components/EditThumbnailScrollLeft.tsx`
- `src/components/FeaturebaseAuth.tsx`
- `src/components/FeaturebaseFeedback.tsx`
- `src/components/FeaturebaseSupport.tsx`
- `src/components/FeaturebaseSurvey.tsx`
- `src/components/FreeUserWelcomeMessage.tsx`
- `src/components/GeneratedImageAnimation.tsx`
- `src/components/GeneratedImgBtns.tsx`
- `src/components/ImageDisplayCard.tsx`
- `src/components/ImagePopupGeneratedImage.tsx`
- `src/components/InfoHeader.tsx`
- `src/components/LoginPopup.tsx`
- `src/components/MasonryGrid2.tsx`
- `src/components/NewBadge.tsx`
- `src/components/OfferTimer.tsx`
- `src/components/SmallFeedbackWindow.tsx`
- `src/components/TestimonialCarousel.tsx`
- `src/components/UpdatePopup.tsx`
- `src/components/UpdatePopup2.tsx`
- `src/components/homepage/PricingSection.tsx`
- `src/components/homepage/SeeItWorkSection.tsx`
- `src/components/settings/ThemeSwitch.tsx`
- `src/components/thumbnail-generate/EditTabContent.tsx`
- `src/components/thumbnail-generate/GenerateButton.tsx`
- `src/components/thumbnail-generate/GeneratedImageDisplay.tsx`
- `src/components/thumbnail-generate/StylesPromoVideo.tsx`
- `src/components/ui/accordion.tsx`
- `src/components/ui/avatar.tsx`
- `src/components/ui/badge.tsx`
- `src/components/ui/breadcrumb.tsx`
- `src/components/ui/card.tsx`
- `src/components/ui/carousel.tsx`
- `src/components/ui/checkbox.tsx`
- `src/components/ui/collapsible.tsx`
- `src/components/ui/input.tsx`
- `src/components/ui/progress.tsx`
- `src/components/ui/radio-group.tsx`
- `src/components/ui/separator.tsx`
- `src/components/ui/sheet.tsx`
- `src/components/ui/sidebar.tsx`
- `src/components/ui/slider.tsx`
- `src/components/ui/switch.tsx`
- `src/hooks/use-mobile.ts`
- `src/hooks/useJobPersistence.ts`
- `src/hooks/useTypewriterPlaceholder.ts`
- `src/lib/(imageGen)/faceSwap.ts`
- `src/lib/(imageGen)/sendGpt.ts`
- `src/lib/(imageGenV2)/generatePromptV2.ts`
- `src/lib/(imageGenV2)/sendGptFaceV2.ts`
- `src/lib/(imageGenV2)/sendGptV2.ts`
- `src/lib/(imageGenV2)/sendSegFaceImgV2.ts`
- `src/lib/(imageGenV2)/sendSegV2.ts`
- `src/lib/(imageGenV2_Fast)/generatePromptV2_Fast.ts`
- `src/lib/(imageGenV2_Fast)/sendSegFaceImgV2_Fast.ts`
- `src/lib/(imageGenV2_Fast)/sendSegV2_Fast.ts`
- `src/lib/(imageGenV4)/generatePromptV4.ts`
- `src/lib/formatTimestamp.ts`
- `src/lib/handleDownload.ts`
- `src/lib/imageValidation.ts`
- `src/lib/reframeSeg.ts`
- `src/models/processedEvent.model.ts`
- `src/schemas/generateImageSchema.ts`

## Removed public assets

- `public/apple.svg`
- `public/brain.glb`
- `public/demoVdo/neamx-v4-popup-image.webp`
- `public/face-examples/bad-blur.webp`
- `public/face-examples/bad-multiple.webp`
- `public/face-examples/good-lighting.webp`
- `public/face-examples/good.webp`
- `public/facebook.svg`
- `public/file.svg`
- `public/github.svg`
- `public/globe.svg`
- `public/media/icons8-google-pay-96.webp`
- `public/microsoft.svg`
- `public/next.svg`
- `public/usedByCreators/BispoBrunoLeonardo.webp`
- `public/vercel.svg`
- `public/window.svg`

## Follow-up cleanup requested by the user

Removed `.kilo/`, `.swc/`, the separate `communication-practice/` project,
and all nine `tests/*.test.cjs` regression scripts. The app does not import these
scripts and no package command depends on them. The now-unreferenced
`GenerationErrorDisplay.tsx` component was removed as well. Runtime JavaScript
models, `next-sitemap.config.js`, and `postcss.config.mjs` were retained.

Added `.kilo/` and `.swc/` to `.gitignore` so regenerated local tooling files do not
appear as source changes. Other registered Git worktrees outside this project
were left unchanged. The earlier test results above describe verification before
this follow-up removal; those regression scripts are no longer in the project.

A private recovery archive of the removed folders and original edited files is at:

`/tmp/neamx-extra-cleanup-68h3qthh/removed-folders-and-originals.tar.gz`

The archive was verified against SHA-256 checksums before deletion. Its directory
is owner-only (0700), and the archive is owner-only (0600), since the Kilo worktree
contained a local environment file.
