# Changelog

All notable project changes are documented here.

## [0.1.0] - 2026-11-28

### Added
- Android-first Expo / React Native TypeScript application foundation.
- Expo Router root and five-tab navigation: Learn, Practice, Words, Progress, Me.
- Midnight Luxe / Ivory design tokens and theme hook.
- Reusable screen, text, glass card, primary button and feature placeholder components.
- ADR-001 and implementation handoff/status documentation.

### Fixed
- Added the root app route redirect so opening / navigates to /(tabs)/learn instead of showing Expo Router's Unmatched Route page.

### Verification infrastructure
- Added a GitHub Actions workflow for locked dependency installation, Expo Doctor, TypeScript, ESLint and Android JavaScript bundle export.
- Confirmed the npm lockfile exists and its root dependency declarations align with package.json.

### Notes
- CI results and native Android build/device validation are pending.
- Feature routes beyond the starter Learn screen are placeholders.
