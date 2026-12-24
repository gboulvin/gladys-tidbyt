# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-08

### Added

- Tidbyt integration (cloud API): a `Tidbyt` device with brightness and automatic dimming, polled at the configured interval.
- Scene triggers `brightness_changed` and `device_offline`.
- Scene actions to send an image, remove an image and set the brightness.
- `Tidbyt` dashboard widget (live brightness, status, night/day shortcuts) and a "Test the connection" button.
- Descriptions and all manifest texts in English, French, German and Spanish; documentation in the four languages; new cover image.

### Changed

- The SDK `@gladysassistant/integration-sdk` is already at its latest version (0.16.1).

### Removed

- The demonstration devices, weather driver, scene trigger, action and widget of the template.

[Unreleased]: https://github.com/gboulvin/gladys-tidbyt/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-tidbyt/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-tidbyt/releases/tag/v1.1.0
