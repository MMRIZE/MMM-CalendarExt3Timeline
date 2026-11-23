# Changelog

All notable changes to this project will be documented in this file.

## 1.1.0 (2023-01-04)

### Added

- Add `preProcessor` to adjust event data when it arrives as notification, preventing side effects in `eventFilter` and `eventTransformer`.

### Fixed

- Apply `eventFilter` and `eventTransformer` before the draw timing to prevent side effects.

## 1.0.0 (2022-11-11)

- Initial release.
