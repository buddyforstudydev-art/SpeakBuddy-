# Changelog

All notable project changes are documented here.

## [0.1.0] - 2026-11-28

### Added
- Android-first Expo / React Native TypeScript application foundation.
- Expo Router root and five-tab navigation: Learn, Practice, Words, Progress, Me.
- Midnight Luxe / Ivory design tokens and theme hook.
- Reusable screen, text, glass card, primary button and feature placeholder components.
- GitHub Actions foundation verification workflow and npm lockfile.
- ADR-001 and implementation handoff/status documentation.

### Fixed
- Added the root route redirect to the Learn destination.
- Escaped the Learn screen's JSX apostrophe and removed an unused import found by CI linting.
- Updated CI to Node 22.13.0 to satisfy the installed Expo ESLint plugin's engine requirement.

### Verification
- CI run 46180139646: npm ci, Expo Doctor (18/18), and TypeScript passed; ESLint failed on the two Learn screen issues, which have since been fixed. Android bundle export was skipped after lint failed.
- A fresh CI run is required to verify the fixes.
- Native Android build and device validation remain pending.
- npm ci reported 17 audit findings (12 moderate, 5 high); dependency-path review remains open.
