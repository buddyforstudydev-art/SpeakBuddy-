# ADR-002 — Android speech capture feasibility spike

**Status:** Accepted for a development-only spike; production audio architecture remains open  
**Date:** 29 November 2026  
**Branch:** feat/android-frontend-foundation

## Context

SpeakBuddy's parent architecture specifies an offline native speech pipeline that consumes 16 kHz mono audio in 30 ms frames. The current app is Expo SDK 54. The SDK 54 bundled Expo Audio recorder API is file-oriented; its high-quality preset uses 44.1 kHz stereo AAC rather than delivering the required live PCM frames.

The native speech runtime must not upload audio, persist raw audio by default or request microphone permission during onboarding. Permission is requested only when a learner explicitly starts a speaking activity.

## Decision

For a bounded technical proof of concept, add a local Android-only Expo module using Android `AudioRecord`.

The development-only capture screen:
- requests microphone permission after an explicit tap;
- requests 16 kHz, mono, 16-bit PCM input;
- reads 480-sample / 30 ms chunks for a 4.8-second full-frame check;
- measures capture metadata and amplitude only;
- does not write audio to storage or return raw PCM to JavaScript;
- stops on the time limit, explicit stop, screen exit, app backgrounding or module destruction.

The local module is registered through Expo Autolinking. The normal diagnostic screen and learner navigation are not changed.

## Consequences

- The project remains on Expo SDK 54; no SDK upgrade is required for this capture proof.
- The app now declares Android microphone permission for this development spike, but the runtime dialog remains just-in-time.
- A native rebuild is required after pulling the module.
- This does not implement VAD, speech recognition, tutor inference, TTS, scoring or placement.
- 16 kHz capture support is device-dependent and must be tested on physical Tier L and Tier M hardware.
- The production decision between whisper.cpp and other native inference runtimes remains open. The parent-pack Whisper Base choice remains the baseline for evaluation; sherpa-onnx may be compared without silently replacing the product decision.
- No speech runtime/model is added to the app binary in this ADR.

## Rejected for this spike

- Treating Expo SDK 54's file-based AAC recorder preset as equivalent to a streaming 16 kHz PCM interface.
- Upgrading Expo SDK solely to obtain a newer audio API before measuring the native capture route.
- Adding cloud speech services or audio upload.
- Enabling background recording.
- Implementing CEFR scoring before speech recognition and evidence quality are validated.

## References

- [Expo SDK 54 Expo Audio source](https://github.com/expo/expo/tree/sdk-54/packages/expo-audio)
- [Expo local modules](https://docs.expo.dev/modules/get-started/)
- [Android AudioRecord](https://developer.android.com/reference/android/media/AudioRecord)
- [whisper.cpp Android sample](https://github.com/ggml-org/whisper.cpp/tree/master/examples/whisper.android)
- [sherpa-onnx Android guide](https://k2-fsa.github.io/sherpa/onnx/android/index.html)
