# Building the AAB from a TWA project — the Bubblewrap runbook

One procedure for every Swissystem7 app that ships to Google Play as a Trusted Web Activity. It is written against the two committed manifests — MelodyMath's `android/twa-manifest.json` and ScoutAI's `android/twa-manifest.json` — and every command below is taken from the official Bubblewrap CLI documentation (GoogleChromeLabs/bubblewrap, `packages/cli/README`); no flags are invented. The older debug-APK release is a different artefact and is covered in `docs/android-release.md` — do not upload that APK.

## 0. Prerequisites

- Node.js 18 or above, then:

```bash
npm i -g @bubblewrap/cli
```

- On its first run Bubblewrap offers to download and install the JDK and the Android SDK; accept, and accept the Android SDK licence when asked. The first invocation of any command stops on that interactive question, so run it in a real terminal.
- `bubblewrap doctor` verifies that the JDK and the Android SDK are where the config expects them and at the right versions.

## 1. Two ways in — and which one is ours

**Fresh project.** `init` generates an Android project from a live Web App Manifest:

```bash
bubblewrap init --manifest="https://melodymath.vercel.app/manifest.webmanifest"
```

`--manifest` takes the **URL** of the web manifest — a local file path is rejected (`Invalid URL`). `init` downloads the manifest, proposes values derived from it, asks you to confirm or correct each one, and asks for the details needed to generate a signing key. Note that the package id it derives automatically comes from the domain; ours are set deliberately (below), which is why this is not our path.

**Our path — the manifest is already committed.** Both apps carry a finished `twa-manifest.json` in the repo (`android/twa-manifest.json`). Copy it into a fresh working directory **outside** the repo and build there:

```bash
mkdir ~/melodymath-twa && cd ~/melodymath-twa
cp <repo>/android/twa-manifest.json .
```

The build reads the manifest from the working directory (`bubblewrap build --manifest="<path>"` exists if it ever lives elsewhere). After editing `twa-manifest.json`, regenerate the Android project with:

```bash
bubblewrap update
```

`update` bumps `appVersion`/`appVersionCode` unless `--skipVersionUpgrade` is passed; `--appVersionName="<version>"` sets the name explicitly. Anything added to the generated Android project by hand is deleted or overwritten by `update` — the manifest is the source of truth.

## 2. What goes in `twa-manifest.json`

The load-bearing fields, with the real values of the two committed manifests:

| Field | MelodyMath | ScoutAI | Notes |
|---|---|---|---|
| `packageId` | `com.swissystem.melodymath` | `com.swissystem.scoutai` | Permanent once the Play app exists — never change it afterwards. |
| `host` | `melodymath.vercel.app` | `swissystem7.github.io` | The domain the TWA opens; Digital Asset Links are verified against this host. |
| `startUrl` | `/?utm_source=pwa&utm_medium=app` | `/ScoutAI/index.html` | Path on the host where the app starts. |
| `fullScopeUrl` | `https://melodymath.vercel.app/` | `https://swissystem7.github.io/ScoutAI/` | The full scope the TWA is allowed to cover. |
| `webManifestUrl` | `https://melodymath.vercel.app/manifest.webmanifest` | `https://swissystem7.github.io/ScoutAI/manifest.webmanifest` | The live web manifest the values were derived from. |
| `appVersion` / `appVersionCode` | `"1"` / `1` | `"1"` / `1` | Every upload to Play must raise `appVersionCode` by at least 1. |
| `signingKey.path` / `signingKey.alias` | `./android.keystore` / `melodymath` | `./android.keystore` / `scoutai` | Relative to the working directory — the keystore itself is never in the repo (section 3). |
| `iconUrl` / `maskableIconUrl` | the live `icons/icon-512.png` and `icons/icon-maskable-512.png` on the host | same pattern | Must resolve on the live host at build time. |
| `display`, `themeColor`, `backgroundColor`, `orientation`, `splashScreenFadeOutDuration` | from the web manifest | from the web manifest | Presentation; keep them equal to the web manifest. |
| `fallbackType` | `customtabs` | `customtabs` | What happens when asset-link verification fails — see section 5. |
| `generatorApp` | `bubblewrap-cli` | `bubblewrap-cli` | Written by the CLI; leave it. |

## 3. The signing key (the upload key) — outside the repo, always

`init` can generate the key for you; creating it directly with `keytool` is equivalent and is how the rehearsal was run:

```bash
keytool -genkeypair -v -keystore android.keystore -alias melodymath -keyalg RSA -keysize 2048 -validity 10000
```

Rules that do not bend:

- The alias must match `signingKey.alias` in the manifest (`melodymath`, `scoutai`, …).
- `android.keystore` lives only in the working directory. It is never committed, never uploaded anywhere except as Play's upload key, and it is backed up somewhere safe — losing it means an upload-key reset request to Google.
- The keystore password goes into 1Password. Nothing about the key is written into the repo.
- At build time Bubblewrap asks for the keystore password (and the key password, if different). For scripted builds the official route is the environment variables `BUBBLEWRAP_KEYSTORE_PASSWORD` and `BUBBLEWRAP_KEY_PASSWORD` — set them in the shell, never in a file in the repo.
- See your own key's fingerprint with:

```bash
keytool -list -v -keystore android.keystore -alias melodymath
```

The `SHA256:` line there is the **upload key's** fingerprint. Which fingerprint belongs in `assetlinks.json` is a different question — section 5.

## 4. Build

```bash
bubblewrap build
```

Outputs, in the working directory: `app-release-bundle.aab` (the file uploaded to Play) and `app-release-signed.apk` (for installing on a test device). Documented switches, when they are genuinely needed: `--skipPwaValidation` (skip the PWA quality-criteria validation), `--skipSigning` (build unsigned; signing flags are then ignored), `--signingKeyPath` / `--signingKeyAlias` (override the manifest's key for this build).

Before uploading a new release, raise `appVersionCode` in `twa-manifest.json` (or let `bubblewrap update` do it) — Play rejects a bundle whose version code is not higher than the previous one.

## 5. Play App Signing, and the fingerprint that actually goes in assetlinks

Play App Signing means there are two keys, and mixing them up is the classic failure:

1. **The upload key** — yours, from section 3. You sign the AAB with it; Play verifies the upload came from you.
2. **The app signing key** — held by Google. Play re-signs the bundle with it before delivery, so the certificate on every installed copy is the app signing key's, not the upload key's.

A Trusted Web Activity verifies the app against `https://<host>/.well-known/assetlinks.json`. The fingerprint in that file must therefore be the **app signing key's** SHA-256 — the one shown in Play Console under **Release → Setup → App integrity** — not the `keytool` fingerprint of the upload key. Putting the upload key's fingerprint there is exactly how a TWA ends up opening as a Custom Tab.

Mechanics, either route:

- Bubblewrap's own route: `bubblewrap fingerprint add <SHA-256>` records a fingerprint in the project configuration (`fingerprint list` shows them, `fingerprint remove` drops one), and `bubblewrap fingerprint generateAssetLinks --output=<filename>` writes the asset links file from the configuration. Publish the generated file at `https://<host>/.well-known/assetlinks.json`.
- For the Swissystem7 GitHub Pages apps the file is published from the root repo (`swissystem7.github.io`): the fingerprint Aviran copies from Play Console's App integrity page is added to `apps/assetlinks.config.json` there with the repo's `set-fingerprint` tool, which regenerates the served `assetlinks.json`. Never hand-write or guess a fingerprint, and never publish an empty one.

`bubblewrap validate --url=<fullScopeUrl>` checks the wrapped PWA against the TWA quality criteria and is worth running before an upload.

## 6. The statement must live on the TWA's own origin — the MelodyMath lesson

Digital Asset Links are verified against the origin in `twa-manifest.json` (its `host` / `fullScopeUrl`) — and nowhere else. A statement published on a different domain, even your own, does not count. This is not theory; it is what MelodyMath ran into (checked 2027-01-02):

- MelodyMath's manifest points at `melodymath.vercel.app`, but its assetlinks statement existed only on `swissystem7.github.io`. Result: `https://melodymath.vercel.app/.well-known/assetlinks.json` returned **404** while `https://swissystem7.github.io/.well-known/assetlinks.json` returned 200 — and the TWA on the Vercel host had nothing to verify against, so it would open as a Custom Tab.

The rules that follow from it:

1. **Check the exact path on the manifest's own origin.** `https://<host>/.well-known/assetlinks.json` must return 200. A 404 there means unverified, whatever exists on any other domain.
2. **The statement sits on the origin named in `twa-manifest.json`** — the same host the TWA opens. Publishing it on another domain you control (a GitHub Pages root, a project page, a different deployment) does not satisfy the check; each TWA host needs the statement served from itself, with an entry for that app's `packageId`.
3. **The fingerprint is the Play app signing key's, and the order is upload first, publish second.** The SHA-256 in the statement is the App signing certificate shown in Play Console → App integrity — not the upload key's `keytool` fingerprint (section 5). Because that certificate only exists once the app is in Play, the working order is: build → upload the AAB to Play → read the app signing SHA-256 → publish the statement with it on the TWA's origin.
4. **Verify with Google's own check, not just a browser.** Two probes:
   - `curl -sI https://<host>/.well-known/assetlinks.json` — the status must be 200 (and the body served as JSON, without a redirect).
   - The Digital Asset Links API, the same check the official tester runs: `GET https://digitalassetlinks.googleapis.com/v1/statements:list?source.web.site=https://<host>&relation=delegate_permission/common.handle_all_urls` — for a working setup it returns a `statements` array containing this app's package name; for MelodyMath's Vercel host it returned an error fetching the statements from that origin, which is the blocker in machine-readable form.

## 7. Verifying the TWA opens as an app, not a Custom Tab

Both manifests set `fallbackType: "customtabs"`: if Digital Asset Links verification fails, the app still opens — but inside a Chrome Custom Tab, with the browser's URL bar and menu. That fallback is silent, so verify explicitly, in this order:

1. **The file is live and right.** `curl https://<host>/.well-known/assetlinks.json` (for ScoutAI: `https://swissystem7.github.io/.well-known/assetlinks.json`) returns 200, is served as JSON without a redirect, and contains an entry whose `package_name` is this app's `packageId` and whose `sha256_cert_fingerprints` includes the Play **app signing** SHA-256 from section 5.
2. **The PWA validates.** `bubblewrap validate --url=https://melodymath.vercel.app/` (or the app's `fullScopeUrl`) passes.
3. **On a device.** Install the signed APK from the build and open the app:

```bash
bubblewrap install
```

(`--apkFile="/path/to.apk"` if it is not `./app-release-signed.apk`.) Verified looks like: the app opens full-screen, splash in the manifest's `backgroundColor`, **no URL bar, no Chrome menu**. If you see browser chrome, verification failed — recheck step 1 (wrong fingerprint and a stale or redirected assetlinks file are the usual causes), then reinstall.

## Checklist

1. Working directory outside the repo; `twa-manifest.json` copied in; keystore present with the matching alias; password from 1Password.
2. `appVersionCode` raised for a re-upload.
3. `bubblewrap build` → `app-release-bundle.aab` (+ signed APK).
4. Upload the AAB to Play; read the **app signing** SHA-256 in Play Console → App integrity.
5. That fingerprint — and only that one — into the `assetlinks.json` served from the TWA's own origin (section 6; the root-repo `set-fingerprint` route covers only the Pages-hosted apps).
6. `curl -sI https://<host>/.well-known/assetlinks.json` returns 200 and the statements:list API returns this package; then `bubblewrap validate`, `bubblewrap install`, open the app: full-screen, no browser chrome.
