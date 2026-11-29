# SpeakBuddy — Android Speech Runtime Feasibility Spike

**Status:** In progress — native PCM capture proof of concept implemented; Android device measurements pending.  
**Branch:** `feat/android-frontend-foundation`  
**Scope:** Android microphone input and offline speech-runtime feasibility only. This does not implement the diagnostic or AI Talk.

## 1. Objective

Prove that the Android app can acquire microphone input in the target format required by the parent architecture before choosing and integrating an offline speech-recognition runtime.

The parent pipeline specifies 16 kHz mono audio, 30 ms frames, voice activity detection, speech-to-text, local tutor inference and text-to-speech. Its provisional placement and speech-quality gates must be measured on real Indian-English learner speech and representative low-end/mid-range devices. See the parent Product & Engineering pack, Documents 2 and 3, and the Diagnostic Assessment specification.

## 2. SDK 54 integration finding

The project is pinned to Expo SDK 54 and its bundled Expo Audio version is `~1.1.1`.

Inspection of the SDK 54 package source shows that its recording abstraction creates a native `AudioRecorder`, writes a recording file and exposes recorder state and a file URI. Its `RecordingPresets.HIGH_QUALITY` configuration is 44.1 kHz, two-channel AAC on Android. That is useful for conventional recordings, but it does not directly provide the 16 kHz mono, 30 ms PCM frame callback required by the planned live native speech pipeline.

A newer Expo Audio documentation version exposes a real-time PCM stream API, but that API must not be assumed to exist in the SDK 54 package without an explicit SDK upgrade and compatibility review.

**Spike decision:** retain Expo SDK 54 and use a small local Expo native module around Android `AudioRecord` for the capture-format proof. This is a spike-only implementation decision, not a final commitment to the complete speech runtime. Expo's local-module directory and autolinking mechanism are documented in the Expo Modules guide.

## 3. Implemented proof of concept

The local module is `modules/speakbuddy-audio`. It exposes a bounded capture operation to a development-only screen at:

**Me → Developer Tools → Open speech input feasibility**

The Android capture configuration requests:

| Parameter | Requested value |
|---|---:|
| Audio source | `VOICE_RECOGNITION` |
| Sample rate | 16,000 Hz |
| Channel configuration | Mono |
| Encoding | 16-bit PCM |
| Frame size | 480 samples |
| Frame duration | 30 ms |
| Maximum capture duration | 5 seconds; this screen requests 4.8 seconds (160 complete frames) |

The developer screen requests 4,800 ms: exactly 160 × 30 ms frames at 16 kHz. The native code measures sample count, complete 30 ms frames, trailing samples, capture duration, RMS and peak amplitude. It returns summary metadata only.

### Privacy and lifecycle boundaries

- The app requests `RECORD_AUDIO` permission only after the learner/developer taps the test button.
- The capture is performed in a native in-memory buffer. The module does not create an audio file.
- Raw PCM is not returned to JavaScript and no transcription is run.
- No network client or upload path exists in the capture module.
- The test automatically stops after five seconds.
- The capture loop is cancelled on explicit stop, screen unmount, app backgrounding or native-module destruction.
- Android 11/API 30 and later set AudioRecord's privacy-sensitive input flag where supported.
- No background recording service is enabled.

The screen explicitly identifies itself as developer QA. The normal diagnostic screen remains unchanged, does not request microphone permission and does not claim to assess the learner.

## 4. What this spike does not prove

A successful capture-format check proves only that the tested Android device could initialize and read the requested PCM stream for that test. It does not prove:

- recognition accuracy on Indian-accented beginner speech;
- VAD endpoint quality;
- Whisper or sherpa-onnx inference speed;
- tutor-model latency or TTS quality;
- full-duplex or echo-cancellation behaviour;
- sustained battery, thermal or memory performance;
- that every Android device can supply this requested format.

Android's AudioRecord reference says 44.1 kHz is guaranteed across devices while 16 kHz may work on some devices. Therefore, the requested format must be checked on each representative device. Do not silently report a fallback rate as 16 kHz or treat a successful build as device validation.

## 5. Candidate offline inference runtimes

The parent model-selection document remains authoritative. No runtime/model replacement is approved by this spike.

| Candidate | Intended role in evaluation | Evidence and constraints |
|---|---|---|
| whisper.cpp | Primary MVP STT candidate, starting with the parent-pack quantized Whisper Base choice | Official Android sample demonstrates an offline Android app using whisper.cpp. Requires NDK/CMake/JNI integration, model delivery and real-device latency/accuracy tests |
| sherpa-onnx | Technical comparator for native offline ASR, VAD and later TTS integration | Official project documents Android/Kotlin support and offline/streaming ASR. A streaming Zipformer choice is described as Phase 2 in the parent pack, so it must not silently replace the MVP Whisper choice |
| Silero VAD | MVP VAD candidate | Parent-pack choice; tune thresholds against consenting learner speech |
| Kokoro-82M / Piper | Future local TTS candidates | Parent-pack choices; voice clarity, rate and asset licensing still need validation |

Official technical references:
- [whisper.cpp Android sample](https://github.com/ggml-org/whisper.cpp/tree/master/examples/whisper.android)
- [whisper.cpp Android Java sample](https://github.com/ggml-org/whisper.cpp/tree/master/examples/whisper.android.java)
- [sherpa-onnx Android guide](https://k2-fsa.github.io/sherpa/onnx/android/index.html)
- [sherpa-onnx Android build guide](https://k2-fsa.github.io/sherpa/onnx/android/build-sherpa-onnx.html)

Model checkpoints, voice files, runtime versions, redistribution terms and licences must be verified and recorded in model cards before they ship.

## 6. Android device test procedure

Build and install the development client after pulling the feature branch. Native module changes require a native rebuild.

1. Open SpeakBuddy and complete the existing onboarding flow.
2. Go to **Me → Open speech input feasibility**.
3. Read the capture notice and tap **Start 5-second microphone test**.
4. Grant microphone permission only for this test.
5. Speak normally for five seconds, then inspect the capture result.
6. Repeat with the built-in microphone and, where available, a wired headset.
7. Repeat the test after force-stopping and relaunching the app.
8. Deny microphone permission and verify that capture does not start.
9. Start a capture and background the app; verify the capture ends.
10. Record device model, Android version, RAM tier, actual reported format, sample count, RMS/peak, stop reason and any error. Do not record or share the spoken content.

### Required device coverage

| Device class | Required coverage |
|---|---|
| Tier L | At least one real device with 4 GB RAM or less |
| Tier M | At least one common mid-range device around 6 GB RAM |
| Tier H | Optional comparison device with 8 GB+ RAM |
| Emulator | Permission, navigation and basic native-build smoke test only; not evidence for real microphone quality or performance |

Capture-format pass criteria:
- actual reported sample rate is 16,000 Hz;
- mono, 16-bit PCM;
- at least one complete 30 ms frame;
- no partial trailing samples for a full-duration run;
- raw audio not persisted and raw PCM not returned to JavaScript;
- capture ends correctly for duration, user stop and app lifecycle changes.

A device that cannot initialize 16 kHz input is recorded as unsupported for this direct-capture configuration. Any resampling fallback must be a separately measured implementation, not an assumed capability.

## 7. Next inference evaluation gates

After the native capture check passes on Tier L and Tier M devices, add the first STT adapter and benchmark the same fixed speech corpus with the primary Whisper candidate and any approved comparator.

The parent pack's provisional gates include:
- WER of 20% or less on A2+ speech, reported by device tier, proficiency and first language;
- target-word recall of 90% or more in repeat tasks;
- a usable confidence threshold with 80% precision;
- latency against the parent Tier L/M budget, including median and 90th percentile;
- no crash and no more than one-step thermal throttling during the specified ten-minute conversation test;
- no audio or transcript upload.

The proposed Learner Speech Set v1 is 150–200 consenting speakers, with two teacher labels per clip. Public datasets require provenance, rights, consent and licence review. Do not use production learner speech or transcripts in CI.

## 8. Exit criteria

This spike is complete only after:
- Android module autolinking and native debug build pass CI;
- the format test has been run and recorded on at least one Tier L and one Tier M physical Android device;
- permission denial and app-background stop behaviour pass;
- no raw audio file or network transfer is observed;
- the engineering owner records whether the 16 kHz capture path is viable on the supported device matrix.

Only then proceed to native VAD/STT integration. Do not implement placement scoring, CEFR assignment or the learner-facing diagnostic from microphone capture alone.
