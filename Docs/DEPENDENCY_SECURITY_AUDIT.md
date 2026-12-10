# SpeakBuddy — dependency security audit and remediation gate

**Audit date:** 9 December 2026  
**Branch:** `feat/android-frontend-foundation`  
**Baseline:** package manifest and lockfile at the active branch; package dependency files have not changed since the audit workflow checkpoint.  
**Status:** OPEN — remediation candidate not accepted.

## 1. Evidence

The dependency-remediation preview workflow [48273377342](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48273377342) attempted `npm audit fix --package-lock-only --no-fund`.

- The remediation command exited non-zero.
- Reinstalling the candidate lockfile, TypeScript, ESLint and backend regression checks were skipped.
- The workflow uploaded candidate artifact [16267579202](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48273377342/artifacts/16267579202).
- The candidate audit report recorded **26 vulnerabilities: 6 high and 20 moderate; no critical findings**.
- The candidate is not the production lockfile and was not promoted to the active branch.

## 1A. Latest committed-lockfile install snapshot — 10 December 2026

CI locked-dependency installation workflow [48609348871](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48609348871) reported **30 vulnerabilities: 23 moderate, 6 high and 1 critical**.

The package manifest and lockfile at the inspected checkpoint `aa7c737b8c2defa452b695b7002331b1eccda807` have the same Git blob hashes as the current development branch checkpoint when this note was added. The dependency set was therefore unchanged between that install report and this update.

This is an npm install/audit summary, not a completed dependency-path or production-reachability assessment. The critical finding's package path and advisory details have not yet been reconciled against the 9 December candidate report above. Keep remediation **OPEN** until the committed lockfile is audited directly and each finding is classified. Do not infer that the earlier 26-finding candidate report represents the current lockfile.

## 2. Reported dependency chains

| Finding | Reported chain / package | Severity | Remediation constraint |
|---|---|---:|---|
| GHSA-vcc3-ghjq-m6fr, GHSA-qr28-fpjm-wq7f | `decode-uri-component` via `query-string` → `expo-router` | High | npm's forced plan proposed `expo-router@58.0.35`, a breaking major change from the Expo SDK 54 router line. |
| GHSA-qx2v-qp2m-jg93, GHSA-6g55-p6wh-862q and related PostCSS advisories | Nested `postcss` via `@expo/metro-config` | High | npm's forced plan proposed `expo@52.0.49`, which would move away from the project's Expo SDK 54 baseline. |
| GHSA-5p2g-fcmc-qvqq, GHSA-w3rx-r6r6-pgpr | `image-size` | High | npm reported a non-force fix path, but the overall candidate command failed and no tested lockfile was produced. |
| GHSA-25mm-r35j-6hgm and related node-tar advisories | `tar` | High | npm reported a non-force fix path, but the overall candidate command failed and no tested lockfile was produced. |
| GHSA-qxr8-q827-836c and related glob/minimatch advisories | `glob`, `minimatch` through Expo/React Native tooling | Moderate | npm's forced plan proposed `react-native@0.88.2`, a breaking React Native upgrade from 0.81.5 and outside the current Expo SDK 54 baseline. |

The audit report also lists the transitive packages and advisory identifiers. See the workflow artifact for the complete npm-generated report.

## 3. Decision

- Do **not** run or merge `npm audit fix --force` on the active branch.
- Do **not** downgrade Expo to SDK 52 or upgrade React Native/router majors independently of the Expo SDK compatibility matrix.
- Do not add broad npm overrides simply to make the audit count fall; an override can violate the dependent package's tested semver contract.
- Keep the committed `package.json` and `package-lock.json` unchanged until a compatible candidate has passed clean installation and the complete regression/build matrix.
- Treat the unresolved high-severity findings as a production-release security gate. The audit result alone does not establish whether each transitive package is reachable in production runtime; dependency-path and build/runtime exposure must be reviewed.

## 4. Next remediation procedure

1. Re-run the audit against the current committed lockfile to confirm the findings and versions.
2. Identify Expo SDK 54-compatible patch releases for the affected direct/transitive dependency chains.
3. Test narrowly scoped overrides only where API and runtime compatibility are established; document why the override is safe.
4. Generate the lockfile in an isolated candidate branch/worktree.
5. Require `npm ci`, Expo Doctor, TypeScript, ESLint, the full backend regression matrix, Android bundle/native APK build and browser/responsive checks to pass on the exact candidate commit.
6. Re-run `npm audit --audit-level=high`; report any accepted residual advisory with package path, reachability, mitigation and expiry/review date.
7. Promote the candidate only after those checks pass. Do not suppress or relabel unresolved findings.

This document records the failed preview honestly; it does not claim remediation.
