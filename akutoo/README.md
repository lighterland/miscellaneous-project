# Akutoo photo guide

Live path: https://lighterland.github.io/miscellaneous-project/akutoo/

The default app is a simple photo-session guide for Higgsfield Soul ID: prepare, follow 24 suggested shots, then select originals in your gallery and upload manually in Higgsfield. The guide does not access the camera, inspect/import photos, run face analysis, or upload anything. No accounts, analytics or AI backend.

The 24-shot distribution is editorial guidance, not a Higgsfield requirement. Follow the current [official Soul ID guide](https://higgsfield.ai/creator-hub/help-center/ai-models/how-do-i-create-and-use-a-soul-id-character) and upload screen for supported limits and paid-plan requirements. Checklist marks do not establish photo quality, saved files, or likeness.

## Use on a phone

Open the app in Safari or Chrome. Read Prepare, then open Photo list. Use your phone's Camera separately, check each result in your gallery, return to the guide and mark it as taken. Previous, Next and Jump to a photo work without completing any shot. Finish with Select & upload. A friend or stable phone support with the camera timer can help.

Guide marks, selection checks and your last step are saved under `akutoo.photo-guide.v1` in localStorage. Reset checklist asks for confirmation and clears only guide progress, leaving photos and previous sessions untouched. If browser storage is blocked/full, the guide remains usable in memory and explains that progress may be lost. Storage is local to each browser/device and does not sync.

Wait for Ready offline before leaving the network. The guide works offline after its first successful load. Analysis models and workers are excluded from initial precaching; the previous app caches them on demand after online use. A fresh installation of the guide does not make legacy camera analysis available offline.

## Previous app / saved sessions

The secondary footer link opens `#previous-app` and loads the earlier app on demand. Its database, photo files and capture features remain unchanged. Back to photo guide returns to the checklist. The older measurement prototype in `akutoo-m0/` is separate.

In the previous app, grant camera permission only if using capture. Face forward and hold still for the five-second reference, then follow the requested pose. A green Position ready label means automatic capture conditions are met. Shots labelled Manual shot still use the shutter.

Settings provides Guidance voice and Listen to voice. Automatic favors identifiable female voice names, preferring on-device voices; voice quality and offline availability depend on the OS. Choose an installed enhanced voice if available. All spoken instructions remain English.

Photos and settings are local to each browser/device and do not sync. Export separate dataset backups. A new URL/origin does not migrate localhost photos. Keep using the same HTTPS URL and close older tabs after app updates.

## Develop and verify

Node 24: `npm ci`, `npm test`, `npm run lint`, `npm run build`. Run `npm run dev` for local review. Guide browser checks: `npx playwright test tests/e2e/photo-guide.spec.ts`; legacy checks enter through `#previous-app`. All browser checks: `npm run test:e2e` after installing Playwright Chromium, or set `AKUTOO_BROWSER_CHANNEL=chrome`.

Run `node scripts/verify-pages.mjs` after build to verify the GitHub Pages subpath, offline guide resume, all three real local workers online/offline, synthetic capture and same-origin GET/HEAD-only traffic. `AKUTOO_LIVE_URL` may point to a deployed trailing-slash URL only after deployment; local verification does not prove production was updated.

Real-device calibration, diverse sharp/blur samples, sustained performance/heat/battery and 3 m voice/pose acceptance remain unmeasured backlog. A green readiness label is capture readiness, not proof of identity or calibrated accuracy. Saved photos still require visual review.
