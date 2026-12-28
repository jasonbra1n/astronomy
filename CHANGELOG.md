# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.1.1] - 2026-12-28

### Added
- Shared `config.js` (`ASTRONOMY_CONFIG`) containing moon phase thresholds, `phaseEmojis`, `storageKeys`, `allowedParentOrigins`, and alphabetically sorted `popularCities`.
- Offline browser unit test runner (`tests.html` and `tests.js`) covering `getMoonPhaseName`, `calculateTimeDifference`, `formatDate`, and config sorting.
- Inline `<head>` theme bootstrap script in `index.html` to prevent a flash of the wrong theme on load.
- `<meta name="description">` and Open Graph tags in `index.html`.
- `localStorage` persistence for the last-used location (city, manual coordinates, or geolocation), cleared when resetting the city dropdown.
- Loading/disabled state (`"Locating…"`) for the **Get Current Location** button and inline error styling (`.status-line.is-error`) with `role="status" aria-live="polite"` on `#locationDisplay`.
- Polished astronomy-themed layout for both dark (midnight sky) and light (daylight observatory) modes, while preserving LAB Digital Workshop CSS variables and iframe theme sync.
- Dynamic SVG moon phase disc and illumination percentage display in a featured Moon Phase hero card.
- Structured data cards with dedicated label and value typography using tabular numerals for timestamps and angles.
- Dark-mode styling overrides for the Flatpickr date/time picker and styled `<select>` dropdown.
- Favicon link (`favicon.ico`) in `index.html`.
- `CHANGELOG.md` to track project history and releases.

### Changed
- Pinned Flatpickr CDN stylesheet and script in `index.html` to version `4.6.13`.
- Validated `postMessage` origins in `theme.js` against an allowlist (`allowedParentOrigins` and same-origin) and replaced wildcard `'*'` target origin for `requestTheme` with the referrer origin; wrapped `localStorage` access in `try/catch`.
- Guarded DOM initialization in `script.js` so `tests.html` can load core helper functions cleanly.
- Updated `ROADMAP.md` to mark **Add Unit Tests**, **Configuration File**, and origin validation under **Theme Synchronization** as complete.
- Widened responsive dashboard container (`max-width: 1080px`) and balanced the Moon, Sun, and Future Events grid across desktop, tablet, and mobile viewports.
- Replaced the inline emoji `<span>` theme toggle inside `<h1>` with a keyboard-accessible `<button>` in the header.
- Organized Date/Time and Location controls into a compact, easier-to-scan control panel with primary and secondary button styles.
- Replaced inline `onclick` attributes with `addEventListener` bindings in `script.js`.
- Fixed minor documentation drift in `DEV_GUIDE.md` and `README.md`.

### Fixed
- Fixed `dayLength` and `moonUpTime` calculations in `script.js` by matching each rise event to its subsequent set event (`calculateDurationUp()`) and expanded the `SearchRiseSet` lookahead window from `1` to `2` days.
- Replaced blocking `alert()` calls in `getLocation()` and `setManualLocation()` with inline status/error messages in `#locationDisplay`.
- Cleared stale `#citySelect` selection when manual or geolocation coordinates are applied.
- Normalized angles in `getMoonPhaseName()` so negative or out-of-range values wrap properly.
- Fixed unset-location cards displaying `": Location not set"` on initial load by supplying explicit field labels.
- Fixed implicit global `citySelect` reference in `script.js` to use `elements.citySelect`.
- Added Flatpickr `onChange` hook so selecting a new date/time automatically refreshes astronomy data (matching `README.md` and `TESTING_PLAN.md`).
- Removed harsh dark drop shadow from `.container` in light mode and doubled vertical margins on `.data-card`.
- Improved mobile spacing by replacing cramped `3px`/`6px` section padding on small screens.

## [1.1.0] - 2025-12-07

### Added
- Light/dark theme toggle persisted via `localStorage` and defaulting to system preference.
- `postMessage` theme synchronization in `theme.js` for embedding inside the LAB Digital Workshop iframe.
- Popular world cities dropdown for quick location selection.
- Responsive CSS Grid layouts for setup and details sections.
- `TESTING_PLAN.md` outlining unit, integration, UI/UX, and offline test procedures.

### Changed
- Standardized styling to adopt LAB Digital Workshop theme variables from `styling_guide.md`.
- Refactored `updateInfo` in `script.js` into focused helper functions (`updateMoonDetails`, `updateRiseSetTimes`, `updateFutureEvents`).
- Moved header outside the main container and updated project documentation (`README.md`, `ROADMAP.md`, `PROGRESS.md`).

## [1.0.0] - 2025-06-12

### Added
- Initial release using Astronomy Engine (`astronomy.browser.js`).
- Daily and exact-time moon phase calculation with phase angle and emoji indicators.
- Location-based moonrise, moonset, moon transit, moon-up duration, sunrise, sunset, solar noon, and day length calculations.
- Future celestial event predictions for next Full Moon, New Moon, and Solar/Lunar eclipse.
- Interactive Flatpickr date/time picker with "Reset to Now" control.
- Browser Geolocation API support and manual latitude/longitude coordinate input.
- Initial responsive dark-themed interface and custom domain (`CNAME`).
