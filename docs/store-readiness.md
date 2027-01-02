# Store readiness — MelodyMath (refreshed on master 4880503, 2027-01-02)

Refresh of the 2027-01-02 audit (then on 665efe7) after the store
documents landed. Code state only; owner-side items are listed at the
bottom and are not fixable in this repo.

| # | Check | Result | Evidence |
|---|-------|--------|----------|
| 1 | Version + versionCode in the TWA manifest | OK — `appVersion: "1"`, `appVersionCode: 1` | `android/twa-manifest.json`. Valid for a first upload; every later update must bump the code. |
| 2 | `manifest.webmanifest` valid, icons in all sizes | OK | All 5 declared icons exist and the PNG dimensions match the declarations exactly: 192, 512, maskable 192, maskable 512, plus the SVG. The live copy at melodymath.vercel.app/manifest.webmanifest is identical to the repo file. |
| 3 | Service worker does not miss files | OK | `npm run check:sw` passes on the refreshed master (re-run for this refresh). |
| 4 | Tests and checks on clean master | OK | `npm test` 3,436 tests, 3,418 pass, 0 failures, 18 skipped (re-run for this refresh, same totals as the audit). |
| 5 | Store documents | COMPLETE, with one duplicate to settle | `docs/play-submission.md` is merged (PR #1241) and records the contact email aviran2606@gmail.com — settled, no longer an owner item. The privacy page is live (200). The listing text the submission sheet points at is `docs/store-listing.md`. **But a second, older listing copy also exists at `docs/store/store-listing.md` (from PR #1198) and the two files differ** — which copy is canonical is an owner/repo decision, recorded here, not settled by this refresh. Screenshots and the feature graphic have not been produced yet (the shot list is in the listing). |
| 6 | AAB build | EXISTS — built and signed, held by the owner | The first AAB was built and signed earlier (targetSdk 36, shared upload key). It is not re-runnable from the audit machine: the documented Bubblewrap flow's HTTPS fetch of the live manifest/icons dies on this container's egress proxy (TLS record error). The manifest it consumes is verified valid and live (row 2). |
| 7 | `/.well-known/assetlinks.json` on the TWA host | MISSING (HTTP 404) — re-checked today | The statement must be published on the TWA's own origin, melodymath.vercel.app; the record that exists on swissystem7.github.io does not serve this app. It needs the Play App Signing SHA-256 fingerprint, which exists only after the first Play Console upload. Until it is published, the TWA falls back to a Custom Tab (`fallbackType: customtabs` in the manifest). Never invent a fingerprint: when the real one arrives, it is published on this origin. The full runbook is `docs/twa-build.md` (section 6). |

## Owner-side items this audit cannot close

1. Play App Signing SHA-256 → assetlinks on the Vercel origin (row 7),
   after the first upload.
2. The WhatsApp share button in the child-facing UI must move behind
   the existing adult gate before a Families submission — an open gap
   in `docs/PLAY-CONSOLE-GAP.md`, a small code change plus an owner
   decision, in a separate PR.
3. Which listing copy is canonical (row 5): `docs/store-listing.md` or
   `docs/store/store-listing.md`.
4. The remaining Play Console items from `docs/play-submission.md`
   (12 testers, the submission itself). The contact email is settled
   (aviran2606@gmail.com) and is no longer listed here.
5. Bump `appVersionCode` on every update after the first upload.
