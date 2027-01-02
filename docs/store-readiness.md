# Store readiness — MelodyMath (checked on master 665efe7, 2027-01-02)

One audit pass before the Play upload. Code state only; owner-side items
are listed at the bottom and are not fixable in this repo.

| # | Check | Result | Evidence |
|---|-------|--------|----------|
| 1 | Version + versionCode in the TWA manifest | OK — `appVersion: "1"`, `appVersionCode: 1` | `android/twa-manifest.json`. Valid for a first upload; every later update must bump the code. |
| 2 | `manifest.webmanifest` valid, icons in all sizes | OK | All 5 declared icons exist and the PNG dimensions match the declarations exactly: 192, 512, maskable 192, maskable 512, plus the SVG. The live copy at melodymath.vercel.app/manifest.webmanifest is identical to the repo file. |
| 3 | Service worker does not miss files | OK | 235 precached assets, 0 missing on disk; 204 normalized references from the entry pages (index, curriculum, offer, privacy, terms, functions, pilot) — 0 existing files left unprecached. `npm run check:sw` passes. |
| 4 | Tests and checks on clean master | OK | `npm test` 3,436 tests, 0 failures. `check:assets`, `check:html`, `check:a11y-static`, `check:i18n`, `check:circular`, `doctor`, `test:pilot` — all exit 0. |
| 5 | AAB build | NOT RE-RUNNABLE FROM THE AUDIT MACHINE | The build is the documented Bubblewrap flow in `docs/android-release.md` (no npm script). Project generation from the current manifest starts, but the CLI's HTTPS fetch of the live manifest/icons dies on this container's egress proxy (TLS record error) before the app module is generated. The manifest it would consume is verified valid and live (row 2). The first AAB was built and signed earlier (targetSdk 36). |
| 6 | `/.well-known/assetlinks.json` on the TWA host | MISSING (HTTP 404) | Needs the Play App Signing SHA-256 fingerprint, which exists only after the first Play Console upload. Until it is published, the TWA falls back to a Custom Tab (`fallbackType: customtabs` in the manifest). Never invent a fingerprint: when the real one arrives, the root repo's `set-fingerprint` flow publishes it. |

## Owner-side items this audit cannot close

1. Play App Signing SHA-256 → assetlinks (row 6).
2. Bump `appVersionCode` on every update after the first upload.
3. The remaining Play Console items from `docs/PLAY-CONSOLE-GAP.md`
   (contact email, 12 testers, the submission itself).
