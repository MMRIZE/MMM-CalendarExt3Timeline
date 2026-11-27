# Changelog

All notable changes to this project will be documented in this file. See [commit-and-tag-version](https://github.com/absolute-version/commit-and-tag-version) for commit guidelines.

## [1.2.1](https://github.com/MMRIZE/MMM-CalendarExt3Timeline/compare/v1.2.0...v1.2.1) (2026-11-27)

### Fixed

* respect basePath for shared module import ([ec42adf](https://github.com/MMRIZE/MMM-CalendarExt3Timeline/commit/ec42adfd6771f98893fdc75bdfa2e2500e0e2cdd))

### Chores

* update devDependencies ([3cf2d60](https://github.com/MMRIZE/MMM-CalendarExt3Timeline/commit/3cf2d6058476222eae643608f4ad9e2701eb044a))

## [1.2.0](https://github.com/MMRIZE/MMM-CalendarExt3Timeline/compare/v1.1.0...v1.2.0) (2026-11-23)

### Added

* add demo script ([17a8541](https://github.com/MMRIZE/MMM-CalendarExt3Timeline/commit/17a8541523f105e0105f0148e3fd4a5ea87cc02e))
* **config:** add module config schema ([97de1e3](https://github.com/MMRIZE/MMM-CalendarExt3Timeline/commit/97de1e3ac241112637aac305504f976a970dd4e7))
* **timeline:** add event grouping and unlimited stacks ([932ea62](https://github.com/MMRIZE/MMM-CalendarExt3Timeline/commit/932ea62ac650fc636b5bae95d0c48d45dfb31e00))

### Documentation

* add Code of Conduct file ([955b02f](https://github.com/MMRIZE/MMM-CalendarExt3Timeline/commit/955b02f3493821fdaa69f7546f634a3c50f5cbe8))
* add update instructions ([254a915](https://github.com/MMRIZE/MMM-CalendarExt3Timeline/commit/254a91592d7d72cd200fe416785e89021a64a7d5))
* update README to reference CHANGELOG for release history ([8e4752c](https://github.com/MMRIZE/MMM-CalendarExt3Timeline/commit/8e4752cfb4a6c9b2cb46e4066e9352ea6c7c0fbe))

### Chores

* add "type" field to package.json ([ba80bf5](https://github.com/MMRIZE/MMM-CalendarExt3Timeline/commit/ba80bf54dd8911162b2ae90dd845ab5654f39d56))
* add Dependabot config ([5d78c61](https://github.com/MMRIZE/MMM-CalendarExt3Timeline/commit/5d78c6191aed4afef852b0b0c902d25c490eae6e))
* add ESLint configuration ([ea269fa](https://github.com/MMRIZE/MMM-CalendarExt3Timeline/commit/ea269faad174036f972d4a0f406594a7da3324bf))
* add release scripts ([28910bd](https://github.com/MMRIZE/MMM-CalendarExt3Timeline/commit/28910bdbb884fda62d80bbbbad37f1b6ee99f16e))
* add screenshot to repo ([edf2241](https://github.com/MMRIZE/MMM-CalendarExt3Timeline/commit/edf22415c52c2e0c8f8847dc7263202be4d71f03))
* switch to markdown ([a9c75ba](https://github.com/MMRIZE/MMM-CalendarExt3Timeline/commit/a9c75ba72abcfdb77bfe14101a0a2c005431b3ae))

### Code Refactoring

* use CX3_Shared submodule ([0998cda](https://github.com/MMRIZE/MMM-CalendarExt3Timeline/commit/0998cdaa89cbedd6e252c2f0d228b40461c67b9c))

### Tests

* **timeline:** expand unit coverage ([8e8853c](https://github.com/MMRIZE/MMM-CalendarExt3Timeline/commit/8e8853caf6b98b37296d5a38b62f3235357c54b9))

## 1.1.0 (2023-01-04)

### Added

- Add `preProcessor` to adjust event data when it arrives as notification, preventing side effects in `eventFilter` and `eventTransformer`.

### Fixed

- Apply `eventFilter` and `eventTransformer` before the draw timing to prevent side effects.

## 1.0.0 (2022-11-11)

- Initial release.
