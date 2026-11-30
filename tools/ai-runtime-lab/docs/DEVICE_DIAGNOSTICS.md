# Android device diagnostics — implementation note

## Purpose

Collect a small, permission-free device capability snapshot before selecting AI model packs or starting a benchmark. This is a development tool, not a production learner feature.

## Values collected

| Field | Android source | Why it is collected |
|---|---|---|
| Manufacturer, brand, model, device codename | `Build` | Identify the tested hardware |
| Android release and API level | `Build.VERSION` | Identify the OS runtime |
| Logical processor core count | `Runtime.availableProcessors()` | Coarse device descriptor; not a CPU performance benchmark |
| Supported ABIs | `Build.SUPPORTED_ABIS` | Check native model/runtime binary compatibility |
| Total and available RAM | `ActivityManager.MemoryInfo` | Provisional model-tier selection and runtime headroom |
| Android low-RAM device flag | `ActivityManager.isLowRamDevice` | Additional OS memory constraint |
| App memory class | `ActivityManager.memoryClass` | Approximate Java heap class; not total device RAM |
| Total and available data-partition storage | `StatFs(Environment.getDataDirectory())` | Check whether model packs may fit |
| Capture timestamp | `System.currentTimeMillis()` | Identify when the snapshot was taken |

No microphone, contacts, location, account, personal files, serial number or advertising identifier is accessed. The module has no permission declarations and makes no network requests. Results exist only in the current screen state and are not persisted.

## Device-tier heuristic

- Up to 4 GiB total RAM: Tier L.
- 5 GiB to below 8 GiB: Tier M candidate.
- 8 GiB or more: Tier H.
- Gaps and unavailable values: Unclassified.

The Tier M numeric range is a temporary lab heuristic around the specification's approximately 6 GB tier. It is intentionally labelled candidate and must not be treated as a final support matrix.

RAM alone is insufficient to approve a model. Native runtime memory, model mmap behaviour, available RAM under load, storage, ABI, latency, thermal behaviour, battery use and ASR/tutor/TTS quality must be measured separately.

## Current limitations

- CPU core count is descriptive only. No CPU benchmark is implemented.
- Available RAM changes over time and is not a stable model-fit guarantee.
- Free storage is for the shared data partition, not an app-specific quota.
- Battery, thermal, GPU/NPU and sustained-load measurements are not implemented.
- The module currently targets Android only. The web entry point reports unsupported.
- There is no model download or inference capability in this increment.

## Manual validation

1. Install the lab using an Android development build.
2. Open Device diagnostics and refresh the snapshot.
3. Compare Android release, API level, model, ABI, RAM and storage with Android Settings or ADB.
4. Repeat after closing memory-heavy applications; available RAM may change.
5. Confirm Android does not display a microphone or location permission prompt.
6. Run `npm test` and `npm run typecheck` from this directory.

Record only hardware/OS metadata and numeric measurements in test notes. Do not capture or share speech content.
