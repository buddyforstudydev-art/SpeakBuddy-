# ADR-001: Android-first React Native application foundation

- Status: Accepted
- Date: 2026-11-28
- Scope: Milestones 0–1

## Context
The default branch audit found product/specification documents only. No app entry point, package manifest, navigation implementation, UI component tree or test configuration was found. The product pack defines an Android-first, offline-first, on-device AI learning product. The page-level UI specification recommends React Native with Expo, TypeScript and Expo Router as an assumed implementation stack.

## Decision
1. Build the learner client as an Android-first React Native application using Expo development builds and TypeScript.
2. Use Expo Router for file-based navigation.
3. Follow UI-UX-Instructions navigation exactly: Learn (/learn), Practice (/practice), Words (/words), Progress (/progress), Me (/me).
4. Use the Midnight Luxe dark-first visual system and Ivory light theme tokens.
5. Keep learner data local-first. SQLite is the intended source of truth; no cloud sync, mandatory account, cloud AI or audio upload is introduced in this milestone.
6. Feature placeholders do not represent completed product workflows.
7. Admin console, iOS parity, human rooms, AI debate/group discussion and phoneme-level pronunciation remain outside this Android MVP foundation.

## Consequences
- The repository gains an Expo application shell and shared design primitives.
- Native AI runtime integration remains a future milestone and requires a native development build.
- Package versions are a proposed compatible baseline and require install, typecheck, Android build and device validation.
- This decision does not approve assumptions about Firebase, subscriptions, Pro entitlements or remote accounts.

## Alternatives
- Flutter is allowed by the parent architecture but the UI specification's assumed stack and product-owner decision favour React Native.
- Native Kotlin UI is deferred; native modules remain available for performance-critical AI runtime work.
- A web learner client is not part of this Android-first milestone.
